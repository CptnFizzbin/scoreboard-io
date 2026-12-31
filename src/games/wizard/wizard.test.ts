import { describe, expect, it } from "vitest"

import { createTestContext } from "@/engine/create-test-context.ts"

import { wizard } from "./wizard.ts"

const context = createTestContext({ state: undefined, round: 5 })
const phases = typeof wizard.phases === "function" ? wizard.phases(5, context) : wizard.phases
const [, play] = phases

describe("wizard definition", () => {
  it.each([[0, 0, 20], [3, 3, 50], [1, 4, -30], [4, 1, -30]])(
    "scores a bid of %i with %i tricks as %i",
    (bid, tricks, points) => {
      expect(wizard.score?.({ bid, tricks }, context)).toBe(points)
    },
  )

  it.each([
    [5, null],
    [7, "2 extra tricks"],
    [4, "1 missing tricks"],
  ])("checks %i tricks taken in round 5", (tricks, message) => {
    expect(play.validate?.({ ...context, total: () => tricks })).toBe(message)
  })

  it.each(phases)("summarises the bids during $name", ({ summary }) => {
    const totals: Record<string, number> = { bid: 4, tricks: 2 }
    expect(summary?.({ ...context, total: (id) => totals[id] })).toBe("Bidding 4 for 5")
  })
})
