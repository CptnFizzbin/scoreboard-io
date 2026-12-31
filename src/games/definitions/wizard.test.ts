import { describe, expect, it } from "vitest"

import { calcRoundScore } from "@/games/wizard/score/calc-round-score.ts"

import { createTestContext } from "./create-test-context.ts"
import { wizard } from "./wizard.ts"

const phases = typeof wizard.phases === "function" ? wizard.phases(1, createTestContext()) : wizard.phases
const [, play] = phases

describe("wizard definition", () => {
  it.each([[0, 0], [3, 3], [1, 4], [4, 1]])(
    "scores a bid of %i with %i tricks like the existing game",
    (bid, tricks) => {
      expect(wizard.score?.({ bid, tricks }, createTestContext())).toBe(calcRoundScore(bid, tricks))
    },
  )

  it.each([
    [5, null],
    [7, "2 extra tricks"],
    [4, "1 missing tricks"],
  ])("checks %i tricks taken in round 5", (tricks, message) => {
    const context = { ...createTestContext({ round: 5 }), total: () => tricks }
    expect(play.validate?.(context)).toBe(message)
  })

  it.each(phases)("summarises the bids during $name", ({ summary }) => {
    const totals: Record<string, number> = { bid: 4, tricks: 2 }
    const context = { ...createTestContext({ round: 5 }), total: (id: string) => totals[id] }
    expect(summary?.(context)).toBe("Bidding 4 for 5")
  })
})
