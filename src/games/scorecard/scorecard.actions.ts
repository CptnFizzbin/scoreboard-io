import { createAction } from "@reduxjs/toolkit"

import type { UUID } from "@/lib/uuid.ts"

export const addPlayer = createAction<{ id: UUID; name: string }>(
  "game/scorecard/addPlayer",
)
export const removePlayer = createAction<{ id: UUID }>(
  "game/scorecard/removePlayer",
)

// Negative points are subtracted from the score
export const addPoints = createAction<{ playerId: UUID; points: number }>(
  "game/scorecard/addPoints",
)

export const startNewGame = createAction("game/scorecard/newGame")
