import { describe, expect, it } from "vitest"

import { wingspan } from "./wingspan.ts"

const getPhaseNames = (round: number) => {
  const { phases } = wingspan
  return (typeof phases === "function" ? phases(round) : phases).map(({ name }) => name)
}

describe("wingspan definition", () => {
  it.each([1, 2, 3])("only scores the round goal in round %i", (round) => {
    expect(getPhaseNames(round)).toEqual(["Round Goal"])
  })

  it("adds final scoring to the last round", () => {
    expect(wingspan.rounds).toBe(4)
    expect(getPhaseNames(4)).toEqual(["Round Goal", "Final Scoring"])
  })
})
