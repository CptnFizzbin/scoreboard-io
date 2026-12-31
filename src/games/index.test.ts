import { describe, expect, it } from "vitest"

import type { GameDefinition } from "./game-definition.types.ts"
import { games } from "./index.ts"

const ENDLESS_ROUNDS_CHECKED = 20

const duplicates = (ids: string[]) =>
  ids.filter((id, index) => ids.indexOf(id) !== index)

function getRoundCount({ rounds }: GameDefinition, playerCount: number) {
  if (rounds === "endless") return ENDLESS_ROUNDS_CHECKED
  return Math.floor(typeof rounds === "function" ? rounds({ playerCount }) : rounds)
}

/** Every round's phases, for each number of players the game allows. */
function getGames(definition: GameDefinition) {
  const { players: { min, max = min }, phases } = definition

  return Array.from({ length: max - min + 1 }, (_, extraPlayers) => {
    const roundCount = getRoundCount(definition, min + extraPlayers)
    return Array.from({ length: roundCount }, (_round, index) =>
      typeof phases === "function" ? phases(index + 1) : phases)
  })
}

const getRounds = (definition: GameDefinition) => getGames(definition).flat()

describe("game index", () => {
  it("has unique game ids", () => {
    expect(duplicates(games.map((game) => game.id))).toEqual([])
  })

  describe.each(games)("$id", ({ id, name, load }) => {
    it("matches its definition", async () => {
      expect(await load()).toMatchObject({ id, name })
    })

    it("has at least one round, phase and counter", async () => {
      const playedGames = getGames(await load())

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

    it("has counter ids that are unique within each round", async () => {
      for (const phases of getRounds(await load())) {
        const ids = phases.flatMap(({ counters }) => counters.map((c) => c.id))
        expect(duplicates(ids)).toEqual([])
      }
    })

    it("only shows counters from earlier phases", async () => {
      for (const phases of getRounds(await load())) {
        const earlierIds: string[] = []
        for (const { counters, show = [] } of phases) {
          expect(show.filter((shownId) => !earlierIds.includes(shownId))).toEqual([])
          earlierIds.push(...counters.map((counter) => counter.id))
        }
      }
    })

    it("only has steps that are positive whole numbers", async () => {
      const counters = getRounds(await load()).flat().flatMap((phase) => phase.counters)

      for (const { steps = [1] } of counters) {
        expect(steps).not.toHaveLength(0)
        expect(steps.filter((step) => !Number.isInteger(step) || step <= 0)).toEqual([])
      }
    })

    it("can reach every round and phase", async () => {
      const definition = await load()

      for (const rounds of getGames(definition)) {
        const phases = rounds.flat()
        const mustEnd = definition.rounds === "endless" ? phases : phases.slice(0, -1)
        expect(mustEnd.filter(({ endLabel }) => !endLabel)).toEqual([])
      }
    })
  })
})
