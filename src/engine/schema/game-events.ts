import { createAction } from "@reduxjs/toolkit"

import type { GameEventPayload, PlayerEventPayload } from "./game-definition.types.ts"

export const gameStarted = createAction<GameEventPayload>("game/gameStarted")

export const roundStarted = createAction<GameEventPayload>("game/roundStarted")
export const roundEnded = createAction<GameEventPayload>("game/roundEnded")

export const phaseStarted = createAction<GameEventPayload & { phaseId: string }>("game/phaseStarted")
export const phaseEnded = createAction<GameEventPayload & { phaseId: string }>("game/phaseEnded")

export const counterChanged = createAction<PlayerEventPayload & { counterId: string; value: number }>(
  "game/counterChanged",
)

export const playerAdded = createAction<PlayerEventPayload>("game/playerAdded")
// Sent just before the player is removed, so the context still includes them
export const playerRemoved = createAction<PlayerEventPayload>("game/playerRemoved")
