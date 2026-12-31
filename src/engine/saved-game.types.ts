import type { UUID } from "@/lib/uuid.ts"

import type { Player } from "./schema/game-definition.types.ts"

export interface Position {
  round: number
  /** An index into the round's phases, or a screen shown after them. */
  step: number | "results" | "finished"
}

export type RecordedEvent =
  | { kind: "counterChanged"; playerId: UUID; counterId: string; value: number }
  | { kind: "playerAdded" | "playerRemoved"; playerId: UUID }
  /** `type` is the action's type. Table actions have no player. */
  | { kind: "action"; type: string; playerId?: UUID }

export interface RecordedStep {
  round: number
  /** A phase's id, "results" or "finished". */
  stepId: string
  events: RecordedEvent[]
}

export interface SavedGame {
  /** Everyone who has played, including removed players. */
  players: Player[]
  /** Who the game started with. Later changes are in `steps`. */
  startingPlayerIds: UUID[]
  position: Position
  steps: RecordedStep[]
}
