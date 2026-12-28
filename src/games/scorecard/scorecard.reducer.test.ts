import { describe, expect, it } from "vitest"

import {
  addPlayer,
  addPoints,
  removePlayer,
  startNewGame,
} from "@/games/scorecard/scorecard.actions"
import { scorecardReducer } from "@/games/scorecard/scorecard.reducer"

const alice = { id: crypto.randomUUID(), name: "Alice" }
const bob = { id: crypto.randomUUID(), name: "Bob" }

function createState() {
  return [addPlayer(alice), addPlayer(bob)].reduce(
    scorecardReducer,
    scorecardReducer(undefined, { type: "init" }),
  )
}

describe("scorecardReducer", () => {
  it("keeps a running total for each player", () => {
    const state = [
      addPoints({ playerId: alice.id, points: 15 }),
      addPoints({ playerId: alice.id, points: -20 }),
    ].reduce(scorecardReducer, createState())

    expect(state.players[alice.id].score).toBe(-5)
    expect(state.players[bob.id].score).toBe(0)
  })

  it("resets scores but keeps players on a new game", () => {
    const state = [
      addPoints({ playerId: bob.id, points: 7 }),
      startNewGame(),
    ].reduce(scorecardReducer, createState())

    expect(Object.keys(state.players)).toEqual([alice.id, bob.id])
    expect(state.players[bob.id].score).toBe(0)
  })

  it("removes a player", () => {
    const state = scorecardReducer(createState(), removePlayer(alice))

    expect(Object.keys(state.players)).toEqual([bob.id])
  })
})
