import { describe, expect, it } from "vitest"

import { calcRoundScore } from "@/games/wizard/score/calc-round-score.ts"

import { wizard } from "./wizard.ts"

const [round] = wizard.rounds
const [, play] = round.phases

describe("wizard definition", () => {
  it.each([[0, 0], [3, 3], [1, 4], [4, 1]])(
    "scores a bid of %i with %i tricks like the existing game",
    (bid, tricks) => {
      expect(round.score?.({ bid, tricks })).toBe(calcRoundScore(bid, tricks))
    },
  )

  it.each([
    [5, null],
    [7, "2 extra tricks"],
    [4, "1 missing tricks"],
  ])("checks %i tricks taken in round 5", (tricks, message) => {
    const context = { round: 5, playerCount: 3, total: () => tricks }
    expect(play.validate?.(context)).toBe(message)
  })
})
