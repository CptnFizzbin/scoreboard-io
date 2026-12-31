import { describe, expect, it } from "vitest"

import { createTestContext } from "@/games/create-test-context.ts"

import { wingspan } from "./wingspan.ts"

const context = createTestContext({ state: { playerId: null } })

const getPhaseIds = (round: number) => {
  const { phases } = wingspan
  return (typeof phases === "function" ? phases(round, context) : phases).map(({ id }) => id)
}

describe("wingspan definition", () => {
  it.each([1, 2, 3])("only scores the round goal in round %i", (round) => {
    expect(getPhaseIds(round)).toEqual(["roundGoal"])
  })

  it("adds final scoring to the last round", () => {
    expect(wingspan.rounds).toBe(4)
    expect(getPhaseIds(4)).toEqual(["roundGoal", "finalScoring"])
  })
})
