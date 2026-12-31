import { describe, expect, it } from "vitest"

import { createTestContext } from "./create-test-context.ts"
import { wingspan } from "./wingspan.ts"

const getPhaseNames = (round: number) => {
  const { phases } = wingspan
  return (typeof phases === "function" ? phases(round, createTestContext()) : phases).map(({ name }) => name)
}

describe("wingspan definition", () => {
  it.each([1, 2, 3])("only scores the round goal in round %i", (round) => {
    expect(getPhaseNames(round)).toEqual(["Round Goal"])
  })

  it("adds final scoring to the last round", () => {
    expect(wingspan.rounds).toBe(4)
    expect(getPhaseNames(4)).toEqual(["Round Goal", "Final Scoring"])
  })

  it("passes the first player tag along each round", () => {
    const players = ["Alice", "Bob", "Carol"].map((name) => ({ id: crypto.randomUUID(), name }))
    const taggedNames = [1, 2, 3, 4].map((round) => {
      const tags = wingspan.tagPlayers?.({ ...createTestContext({ round }), players }) ?? {}
      return players.filter(({ id }) => tags[id]?.includes("First Player")).map(({ name }) => name)
    })

    expect(taggedNames).toEqual([["Alice"], ["Bob"], ["Carol"], ["Alice"]])
  })
})
