import type { UUID } from "@/lib/uuid.ts"

export type { UUID }

export type RoundPhase = "bidding" | "play" | "results"

export interface WizardState {
  round: number
  phase: RoundPhase
  dealer: UUID | null
  players: {
    [playerId: UUID]: Player
  }
  history: {
    [round: number]: RoundHistory
  }
}

export interface Player {
  id: UUID
  name: string
  bid: number
  tricks: number
  score: number
}

export interface RoundHistory {
  [playerId: UUID]: {
    bid: number
    tricks: number
    score: number
  }
}
