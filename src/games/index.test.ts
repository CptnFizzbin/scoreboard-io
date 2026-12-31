import { describe, expect, it } from "vitest"

import { games } from "./index.ts"

const duplicates = (ids: string[]) =>
  ids.filter((id, index) => ids.indexOf(id) !== index)

describe("game index", () => {
  it("has unique game ids", () => {
    expect(duplicates(games.map((game) => game.id))).toEqual([])
  })

  describe.each(games)("$id", ({ id, name, load }) => {
    it("matches its definition", async () => {
      expect(await load()).toMatchObject({ id, name })
    })

    it("has at least one round, phase and counter", async () => {
      const { rounds } = await load()

      expect(rounds).not.toHaveLength(0)
      for (const { phases } of rounds) {
        expect(phases).not.toHaveLength(0)
        for (const { counters } of phases) {
          expect(counters).not.toHaveLength(0)
        }
      }
    })

    it("has counter ids that are unique within each round", async () => {
      const { rounds } = await load()

      for (const { phases } of rounds) {
        const ids = phases.flatMap(({ counters }) => counters.map((c) => c.id))
        expect(duplicates(ids)).toEqual([])
      }
    })

    it("only shows counters from earlier phases", async () => {
      const { rounds } = await load()

      for (const { phases } of rounds) {
        const earlierIds: string[] = []
        for (const { counters, show = [] } of phases) {
          expect(show.filter((shownId) => !earlierIds.includes(shownId))).toEqual([])
          earlierIds.push(...counters.map((counter) => counter.id))
        }
      }
    })

    it("only has steps that are positive whole numbers", async () => {
      const { rounds } = await load()
      const counters = rounds.flatMap(({ phases }) =>
        phases.flatMap((phase) => phase.counters))

      for (const { steps = [1] } of counters) {
        expect(steps).not.toHaveLength(0)
        expect(steps.filter((step) => !Number.isInteger(step) || step <= 0)).toEqual([])
      }
    })

    it("can reach every round and phase", async () => {
      const { rounds } = await load()
      const phases = rounds.flatMap((round) => round.phases)

      expect(rounds.slice(0, -1).filter(({ repeat }) => repeat === "endless")).toEqual([])
      expect(phases.slice(0, -1).filter(({ endLabel }) => !endLabel)).toEqual([])
    })
  })
})
