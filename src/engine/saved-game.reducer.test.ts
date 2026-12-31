import type { UnknownAction } from "@reduxjs/toolkit"
import { createAction, createReducer } from "@reduxjs/toolkit"
import { describe, expect, it } from "vitest"

import { createTestPlayers } from "@/games/create-test-context.ts"
import { scorecard } from "@/games/definitions/scorecard.ts"
import { wingspan } from "@/games/definitions/wingspan.ts"
import { wizard } from "@/games/definitions/wizard.ts"

import { discardOtherVersions } from "./game-store.ts"
import { canAddPlayer, getActivePlayers, getBlockingMessage, replay, wouldChangeState } from "./replay.ts"
import {
  addPlayer,
  changeCounter,
  goBack,
  goNext,
  removePlayer,
  runAction,
  startNewGame,
} from "./saved-game.actions.ts"
import { canGoBack, createSavedGameReducer } from "./saved-game.reducer.ts"
import type { AnyGameDefinition, GameDefinition, GameEventPayload } from "./schema/game-definition.types.ts"
import * as gameEvents from "./schema/game-events.ts"

const [alice, bob, carol, dave] = createTestPlayers(4)

function play(definition: AnyGameDefinition, players = [alice, bob, carol]) {
  const reducer = createSavedGameReducer(definition)
  let saved = players.map((player) => addPlayer(player)).reduce(reducer, reducer(undefined, { type: "init" }))

  return {
    run: (...actions: UnknownAction[]) => {
      saved = actions.reduce(reducer, saved)
    },
    set: (counterId: string, ...amounts: number[]) => {
      saved = amounts
        .map((amount, index) => changeCounter({ playerId: players[index].id, counterId, amount }))
        .reduce(reducer, saved)
    },
    getSaved: () => saved,
    getView: () => {
      const view = replay(definition, saved)
      if (!view) throw new Error("The game has not started")
      return view
    },
    getPlace: () => `${saved.position.round}:${saved.position.step}`,
  }
}

function playWizardRound(game: ReturnType<typeof play>) {
  const { round } = game.getSaved().position
  game.set("bid", round)
  game.run(goNext())
  game.set("tricks", round)
  game.run(goNext())
}

const makeDealer = (playerId: typeof alice.id) => runAction({ type: "dealer/assignRole", playerId })

describe("starting", () => {
  it("waits for enough players", () => {
    const game = play(wizard, [alice, bob])
    expect(replay(wizard, game.getSaved())).toBeNull()

    game.run(addPlayer(carol))
    expect(game.getView().phase).toMatchObject({ id: "bidding" })
  })

  it("does not go over the most players allowed", () => {
    const game = play(wizard, createTestPlayers(6))
    expect(canAddPlayer(wizard, game.getSaved())).toBe(false)

    game.run(addPlayer(alice))
    expect(game.getSaved().players).toHaveLength(6)
  })

  it("starts a new game with the same players", () => {
    const game = play(wizard)
    playWizardRound(game)
    game.run(removePlayer(alice), addPlayer(dave), startNewGame())

    expect(game.getPlace()).toBe("1:0")
    expect(game.getSaved().players).toEqual([bob, carol, dave])
    expect(game.getView().totals).toEqual({})
  })
})

describe("counters", () => {
  it("stops at the limits", () => {
    const game = play(wingspan, [alice])
    game.set("goal", 10)
    expect(game.getView().context.values[alice.id]).toEqual({ goal: 7 })

    game.set("goal", -10)
    expect(game.getView().context.values[alice.id]).toEqual({ goal: 0 })
  })

  it("only changes counters of the current phase", () => {
    const game = play(wizard)
    game.set("tricks", 1)
    expect(game.getView().context.values[alice.id].tricks).toBe(0)
  })

  it("only keeps the last change to a counter", () => {
    const game = play(scorecard, [alice])
    game.set("score", 1)
    game.set("score", 1)
    game.set("score", 5)

    expect(game.getSaved().steps[0].events).toEqual([
      { kind: "counterChanged", playerId: alice.id, counterId: "score", value: 7 },
    ])
  })

  it("starts each round at the initial value", () => {
    const golf: GameDefinition = {
      id: "golf",
      name: "Golf",
      version: 1,
      players: { min: 1 },
      winner: "lowest",
      rounds: 2,
      phases: [{
        id: "hole",
        name: "Hole",
        endLabel: "Next Hole",
        counters: [{ id: "strokes", label: "Strokes", min: 1, initial: 1 }],
      }],
    }
    const game = play(golf, [alice])
    game.set("strokes", 3)
    game.run(goNext())

    expect(game.getView().context.values[alice.id]).toEqual({ strokes: 1 })
    expect(game.getView().totals[alice.id]).toBe(4)
  })
})

describe("navigation", () => {
  it("goes through phases, results and rounds, and back again", () => {
    const game = play(wizard)
    const places = [game.getPlace()]
    game.run(goNext())
    places.push(game.getPlace())
    game.set("tricks", 1)
    for (let i = 0; i < 2; i++) {
      game.run(goNext())
      places.push(game.getPlace())
    }
    expect(places).toEqual(["1:0", "1:1", "1:results", "2:0"])

    const placesBack = places.map(() => {
      const place = game.getPlace()
      game.run(goBack())
      return place
    })
    expect(placesBack).toEqual(places.toReversed())
    expect(canGoBack(game.getSaved().position)).toBe(false)
  })

  it("stays in a phase that is not valid", () => {
    const game = play(wizard)
    game.run(goNext(), goNext())

    expect(game.getPlace()).toBe("1:1")
    expect(getBlockingMessage(game.getView())).toBe("1 missing tricks")
  })

  it("stays in a phase that never ends", () => {
    const game = play(scorecard, [alice])
    game.run(goNext())
    expect(game.getPlace()).toBe("1:0")
  })

  it("skips results when the game has none, and uses different phases by round", () => {
    const game = play(wingspan, [alice])
    game.run(goNext(), goNext(), goNext())
    expect(game.getPlace()).toBe("4:0")
    game.run(goNext())
    expect(game.getView().phase).toMatchObject({ id: "finalScoring" })
    game.run(goNext())
    expect(game.getView().phase).toBe("finished")
    game.run(goBack())
    expect(game.getPlace()).toBe("4:1")
    game.run(goBack(), goBack())
    expect(game.getPlace()).toBe("3:0")
  })

  it("keeps values entered for later phases when going back", () => {
    const game = play(wizard)
    playWizardRound(game)
    game.run(goNext())
    game.set("bid", 2)
    game.run(goBack(), goBack(), goBack())
    expect(game.getPlace()).toBe("1:0")

    game.run(goNext(), goNext(), goNext())
    expect(game.getPlace()).toBe("2:0")
    expect(game.getView().context.values[alice.id].bid).toBe(2)
  })

  it("ends after the last round", () => {
    const game = play(wizard)
    for (let round = 1; round <= 20; round++) {
      playWizardRound(game)
      game.run(goNext())
    }

    expect(game.getPlace()).toBe("20:finished")
    game.run(goBack())
    expect(game.getPlace()).toBe("20:results")
  })
})

describe("scoring", () => {
  it("counts rounds once they end", () => {
    const game = play(wizard)
    game.set("bid", 1)
    expect(game.getView().totals).toEqual({})
    game.run(goNext())
    game.set("tricks", 1)
    game.run(goNext())

    const expected = { [alice.id]: 30, [bob.id]: 20, [carol.id]: 20 }
    expect(game.getView()).toMatchObject({ roundPoints: expected, totals: expected })
    game.run(goBack())
    expect(game.getView().totals).toEqual({})
  })

  it("corrects later totals when an earlier round changes", () => {
    const game = play(wizard)
    playWizardRound(game)
    game.run(goNext())
    playWizardRound(game)
    expect(game.getView().totals[bob.id]).toBe(40)

    game.run(goBack(), goBack(), goBack(), goBack(), goBack())
    game.run(changeCounter({ playerId: bob.id, counterId: "bid", amount: 1 }))
    game.run(goNext(), goNext(), goNext(), goNext(), goNext())
    expect(game.getPlace()).toBe("2:results")
    expect(game.getView().totals[bob.id]).toBe(10)
  })

  it("counts a phase that never ends live", () => {
    const game = play(scorecard, [alice, bob])
    game.set("score", 12, -3)
    expect(game.getView().totals).toEqual({ [alice.id]: 12, [bob.id]: -3 })
  })
})

describe("features", () => {
  it("passes the dealer on each round, and back when going back", () => {
    const game = play(wizard)
    expect(game.getView().tags[alice.id]).toEqual(["Dealer"])
    playWizardRound(game)
    game.run(goNext())
    expect(game.getView().tags[bob.id]).toEqual(["Dealer"])
    game.run(goBack())
    expect(game.getView().tags[alice.id]).toEqual(["Dealer"])
  })

  it("runs player actions", () => {
    const game = play(wizard)
    game.run(makeDealer(carol.id))
    expect(game.getView().tags).toEqual({ [alice.id]: [], [bob.id]: [], [carol.id]: ["Dealer"] })
  })

  it("knows when an action would do nothing", () => {
    const view = play(wizard).getView()
    const wouldMakeDealer = (playerId: typeof alice.id) =>
      wouldChangeState(wizard, view, { type: "dealer/assignRole", playerId })
    expect([alice.id, bob.id].map(wouldMakeDealer)).toEqual([false, true])
  })
})

describe("changing players", () => {
  it("includes a player who joins mid-round from the start of that round", () => {
    const game = play(wizard)
    playWizardRound(game)
    game.run(goNext(), goNext(), addPlayer(dave))
    expect(game.getView().players).toContainEqual(dave)
    game.run(goBack())
    expect(game.getView().players).toContainEqual(dave)
    game.run(goBack())
    expect(game.getView().players).not.toContainEqual(dave)
  })

  it("gives no points for rounds before a player joined", () => {
    const game = play(wizard)
    playWizardRound(game)
    game.run(addPlayer(dave))
    expect(game.getView().players).toContainEqual(dave)
    expect(game.getView().totals[dave.id]).toBeUndefined()

    game.run(goNext())
    playWizardRound(game)
    expect(game.getView().totals[dave.id]).toBe(20)
  })

  it("hides a removed player everywhere without changing earlier dealers", () => {
    const game = play(wizard, [alice, bob, carol, dave])
    playWizardRound(game)
    game.run(goNext(), removePlayer(bob))
    expect(getActivePlayers(game.getSaved())).toEqual([alice, carol, dave])
    expect(game.getView().tags[carol.id]).toEqual(["Dealer"])

    game.run(goBack())
    expect(game.getView().players).toEqual([alice, carol, dave])
    expect(game.getView().tags[alice.id]).toEqual(["Dealer"])
  })

  it("ends after the current round when a new player lowers the round count", () => {
    const game = play(wizard)
    for (let round = 1; round <= 16; round++) {
      playWizardRound(game)
      game.run(goNext())
    }
    game.run(addPlayer(dave))
    playWizardRound(game)
    game.run(goNext())
    expect(game.getPlace()).toBe("17:finished")
  })

  it("stays finished when a removed player raises the round count", () => {
    const game = play(wizard, [alice, bob, carol, dave])
    for (let round = 1; round <= 15; round++) {
      playWizardRound(game)
      game.run(goNext())
    }
    expect(game.getPlace()).toBe("15:finished")
    game.run(removePlayer(dave))
    expect(game.getView().phase).toBe("finished")
    expect(game.getView().players).toEqual([alice, bob, carol])
  })
})

describe("game state", () => {
  it("sends standard events in order, and runs table actions", () => {
    const shout = createAction<GameEventPayload>("test/shout")
    const reducer = createReducer<string[]>([], (builder) => {
      for (const event of [...Object.values(gameEvents), shout]) {
        builder.addCase(event, (state) => void state.push(event.type.split("/")[1]))
      }
    })
    const definition: GameDefinition<string[]> = {
      id: "test",
      name: "Test",
      version: 1,
      players: { min: 1 },
      reducer,
      tableActions: [{ action: shout, label: "Shout" }],
      rounds: 1,
      phases: [{ id: "only", name: "Only", endLabel: "End", counters: [{ id: "points", label: "Points" }] }],
    }
    const game = play(definition, [alice])
    game.set("points", 1)
    game.run(runAction({ type: shout.type }), addPlayer(bob), removePlayer(bob), goNext())

    expect(game.getView().context.state).toEqual([
      "gameStarted",
      "roundStarted",
      "phaseStarted",
      "counterChanged",
      "shout",
      "playerAdded",
      "playerRemoved",
      "phaseEnded",
      "roundEnded",
    ])
  })
})

describe("saved games", () => {
  it("are discarded when they have another version", async () => {
    const persisted = (version: number) => ({ _persist: { version, rehydrated: true } })
    expect(await discardOtherVersions(persisted(1), 1)).toEqual(persisted(1))
    expect(await discardOtherVersions(persisted(-1), 1)).toBeUndefined()
    expect(await discardOtherVersions(undefined, 1)).toBeUndefined()
  })
})
