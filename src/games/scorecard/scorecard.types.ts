import type { UUID } from "@/lib/uuid.ts"

export interface ScorecardState {
  players: {
    [playerId: UUID]: Player
  }
}

export interface Player {
  id: UUID
  name: string
  score: number
}
