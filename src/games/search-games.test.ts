import { describe, expect, it } from "vitest"

import { scorecard } from "./scorecard/scorecard.ts"
import { searchGames } from "./search-games.ts"
import { wingspan } from "./wingspan/wingspan.ts"
import { wizard } from "./wizard/wizard.ts"

const games = [wizard, wingspan, scorecard]

describe("searchGames", () => {
  it("returns every game for a blank query", () => {
    expect(searchGames(games, "")).toEqual(games)
    expect(searchGames(games, "  ")).toEqual(games)
  })

  it("matches any part of the name", () => {
    expect(searchGames(games, "wi")).toEqual([wizard, wingspan])
    expect(searchGames(games, "span")).toEqual([wingspan])
  })

  it("ignores case and surrounding spaces", () => {
    expect(searchGames(games, " WIZ ")).toEqual([wizard])
  })

  it("returns nothing when no name matches", () => {
    expect(searchGames(games, "chess")).toEqual([])
  })
})
