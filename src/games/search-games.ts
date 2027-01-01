import type { AnyGameDefinition } from "@/engine/schema/game-definition.types.ts"

/** Returns the games whose name contains the query, ignoring case and surrounding spaces. */
export function searchGames(games: AnyGameDefinition[], query: string): AnyGameDefinition[] {
  const text = query.trim().toLowerCase()
  return games.filter(({ name }) => name.toLowerCase().includes(text))
}
