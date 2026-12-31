import { createAction } from "@reduxjs/toolkit"

import type { UUID } from "@/lib/uuid.ts"

export const addPlayer = createAction<{ id: UUID; name: string }>("savedGame/addPlayer")
export const removePlayer = createAction<{ id: UUID }>("savedGame/removePlayer")

export const changeCounter = createAction<{ playerId: UUID; counterId: string; amount: number }>(
  "savedGame/changeCounter",
)

// `type` is the type of one of the game's or its features' actions
export const runAction = createAction<{ type: string; playerId?: UUID }>("savedGame/runAction")

export const goNext = createAction("savedGame/goNext")
export const goBack = createAction("savedGame/goBack")
export const startNewGame = createAction("savedGame/startNewGame")
