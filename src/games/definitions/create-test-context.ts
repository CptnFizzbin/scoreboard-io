import type { GameContext, JsonValue } from "@/games/game-definition.types.ts"

export function createTestContext(context: { round?: number; playerCount?: number } = {}): GameContext {
  const state = new Map<string, JsonValue>()

  return {
    round: 1,
    playerCount: 3,
    ...context,
    getState: (key) => state.get(key),
    setState: (key, value) => void state.set(key, value),
  }
}
