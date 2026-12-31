import type { CounterValues, PhaseContext, Player } from "@/engine/schema/game-definition.types.ts"

export const createTestPlayers = (count: number): Player[] =>
  Array.from({ length: count }, (_, index) => ({
    id: crypto.randomUUID(),
    name: `Player ${index + 1}`,
  }))

interface TestContextOptions<State> {
  state: State
  round?: number
  players?: Player[]
  /** Every player gets these counter values. */
  values?: CounterValues
}

export function createTestContext<State>({
  state,
  round = 1,
  players = createTestPlayers(3),
  values = {},
}: TestContextOptions<State>): PhaseContext<State> {
  return {
    round,
    players,
    playerCount: players.length,
    state,
    values: Object.fromEntries(players.map(({ id }) => [id, values])),
    total: (counterId) => (values[counterId] ?? 0) * players.length,
  }
}
