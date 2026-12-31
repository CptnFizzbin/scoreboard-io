import { describe, expect, it } from "vitest"

import { createTestContext, createTestPlayers } from "./create-test-context.ts"
import type { AnyGameDefinition, GameContext, PhaseDefinition, StandardEvent } from "./game-definition.types.ts"
import { games } from "./index.ts"

const ENDLESS_ROUNDS_CHECKED = 20

const duplicates = (ids: string[]) =>
  ids.filter((id, index) => ids.indexOf(id) !== index)

const STANDARD_EVENTS: Record<StandardEvent["type"], true> = {
  gameStarted: true,
  roundStarted: true,
  phaseStarted: true,
  counterChanged: true,
  phaseEnded: true,
  roundEnded: true,
  playerAdded: true,
  playerRemoved: true,
}

function getRoundCount({ rounds }: AnyGameDefinition, context: GameContext) {
  if (rounds === "endless") return ENDLESS_ROUNDS_CHECKED
  return Math.floor(typeof rounds === "function" ? rounds(context) : rounds)
}

/** Every round's phases, for each number of players the game allows. */
function getGames(definition: AnyGameDefinition): PhaseDefinition[][][] {
  const { players: { min, max = min }, phases } = definition

  return Array.from({ length: max - min + 1 }, (_, extraPlayers) => {
    const players = createTestPlayers(min + extraPlayers)
    const context = createTestContext<unknown>({ state: definition.initialState, players })
    const roundCount = getRoundCount(definition, context)
    return Array.from({ length: roundCount }, (_round, index) =>
      typeof phases === "function" ? phases(index + 1, context) : phases)
  })
}

const getRounds = (definition: AnyGameDefinition) => getGames(definition).flat()

describe("game index", () => {
  it("has unique game ids", () => {
    expect(duplicates(games.map((game) => game.id))).toEqual([])
  })

  describe.each(games)("$id", (definition) => {
    it("has at least one round, phase and counter", () => {
      const playedGames = getGames(definition)

      expect(playedGames).not.toHaveLength(0)
      for (const rounds of playedGames) {
        expect(rounds).not.toHaveLength(0)
        for (const phases of rounds) {
          expect(phases).not.toHaveLength(0)
          for (const { counters } of phases) {
            expect(counters).not.toHaveLength(0)
          }
        }
      }
    })

    it("has phase and counter ids that are unique within each round", () => {
      for (const phases of getRounds(definition)) {
        expect(duplicates(phases.map((phase) => phase.id))).toEqual([])
        const ids = phases.flatMap(({ counters }) => counters.map((c) => c.id))
        expect(duplicates(ids)).toEqual([])
      }
    })

    it("only shows counters from earlier phases", () => {
      for (const phases of getRounds(definition)) {
        const earlierIds: string[] = []
        for (const { counters, show = [] } of phases) {
          expect(show.filter((shownId) => !earlierIds.includes(shownId))).toEqual([])
          earlierIds.push(...counters.map((counter) => counter.id))
        }
      }
    })

    it("only has steps that are positive whole numbers", () => {
      const counters = getRounds(definition).flat().flatMap((phase) => phase.counters)

      for (const { steps = [1] } of counters) {
        expect(steps).not.toHaveLength(0)
        expect(steps.filter((step) => !Number.isInteger(step) || step <= 0)).toEqual([])
      }
    })

    it("can reach every round and phase", () => {
      for (const rounds of getGames(definition)) {
        const phases = rounds.flat()
        const mustEnd = definition.rounds === "endless" ? phases : phases.slice(0, -1)
        expect(mustEnd.filter(({ endLabel }) => !endLabel)).toEqual([])
      }
    })

    it("has a reducer and an initial state, or neither", () => {
      const { initialState, reducer } = definition
      expect(initialState === undefined).toBe(reducer === undefined)
    })

    it("has an initial state that is plain JSON data", () => {
      const state: unknown = definition.initialState ?? null
      expect(JSON.parse(JSON.stringify(state))).toStrictEqual(state)
    })

    it("has a reducer and unique event types for its actions", () => {
      const { playerActions = [], tableActions = [], reducer } = definition
      const types = [...playerActions, ...tableActions].map((action) => String(action.type))

      expect(duplicates([...Object.keys(STANDARD_EVENTS), ...types])).toEqual([])
      expect(types.length > 0 && !reducer).toBe(false)
    })
  })
})
