import { describe, expect, it } from "vitest"

import { createTestContext } from "@/games/create-test-context.ts"
import { calcRoundScore } from "@/games/wizard/score/calc-round-score.ts"

import { wizard } from "./wizard.ts"

const context = createTestContext({ state: { playerId: null }, round: 5 })
const phases = typeof wizard.phases === "function" ? wizard.phases(5, context) : wizard.phases
const [, play] = phases

describe("wizard definition", () => {
  it.each([[0, 0], [3, 3], [1, 4], [4, 1]])(
    "scores a bid of %i with %i tricks like the existing game",
    (bid, tricks) => {
      expect(wizard.score?.({ bid, tricks }, context)).toBe(calcRoundScore(bid, tricks))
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
