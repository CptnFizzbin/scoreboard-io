import { describe, expect, it } from "vitest"

import { createLeaderboard } from "./leaderboard.ts"

const [a, b, c] = [5, 9, 5].map((score) => ({ id: crypto.randomUUID(), score }))

describe("createLeaderboard", () => {
  it.each([
    ["highest", [2, 1, 2]],
    ["lowest", [1, 3, 1]],
  ] as const)("ranks the %s score first, with ties sharing a place", (winner, placements) => {
    const leaderboard = createLeaderboard([a, b, c], winner)
    expect([a, b, c].map(({ id }) => leaderboard.getPlacement(id))).toEqual(placements)
  })
})
