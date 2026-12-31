import { createAction, createReducer } from "@reduxjs/toolkit"

import type { GameFeature, Player, PlayerEventPayload } from "@/engine/schema/game-definition.types.ts"
import { playerRemoved, roundStarted } from "@/engine/schema/game-events.ts"
import type { UUID } from "@/lib/uuid.ts"

export interface RotatingRoleState {
  playerId: UUID | null
}

interface RotatingRoleOptions {
  id: string
  tag: string
  assignLabel: string
}

/**
 * A role, such as dealer, that passes to the next player each round and can also be
 * given to a player by hand.
 */
export function rotatingRole({ id, tag, assignLabel }: RotatingRoleOptions) {
  const initialState: RotatingRoleState = { playerId: null }
  // Each role needs its own action, so that a game can have several roles
  const assignRole = createAction<PlayerEventPayload>(`${id}/assignRole`)

  const reducer = createReducer(initialState, (builder) => {
    builder.addCase(roundStarted, (state, { payload }) => {
      state.playerId = getPlayerAfter(payload.context.players, state.playerId)
    })

    builder.addCase(playerRemoved, (state, { payload }) => {
      if (payload.playerId !== state.playerId) return

      state.playerId = getPlayerAfter(payload.context.players, state.playerId)
    })

    builder.addCase(assignRole, (state, { payload }) => {
      state.playerId = payload.playerId
    })
  })

  return {
    id,
    reducer,
    playerActions: [{ action: assignRole, label: assignLabel }],
    tagPlayers: ({ state }) => state.playerId ? { [state.playerId]: [tag] } : {},
  } satisfies GameFeature<RotatingRoleState>
}

/** The first player when nobody has the role yet. */
function getPlayerAfter(players: Player[], playerId: UUID | null): UUID | null {
  if (players.length === 0) return null

  const index = players.findIndex(({ id }) => id === playerId)
  return players[(index + 1) % players.length].id
}
