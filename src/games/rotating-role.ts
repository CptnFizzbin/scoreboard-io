import { createAction, createReducer } from "@reduxjs/toolkit"

import type { UUID } from "@/lib/uuid.ts"

import type { GameDefinition, Player, PlayerEventPayload } from "./game-definition.types.ts"
import { playerRemoved, roundStarted } from "./game-events.ts"

export interface RotatingRoleState {
  playerId: UUID | null
}

export const assignRole = createAction<PlayerEventPayload>("rotatingRole/assignRole")

const initialState: RotatingRoleState = { playerId: null }

export const rotatingRoleReducer = createReducer(initialState, (builder) => {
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

type RotatingRole = Required<
  Pick<GameDefinition<RotatingRoleState>, "reducer" | "playerActions" | "tagPlayers">
>

/**
 * Parts of a game definition for a role, such as dealer, that passes to the next
 * player each round and can also be given to a player by hand.
 */
export function rotatingRole({ tag, assignLabel }: { tag: string; assignLabel: string }): RotatingRole {
  return {
    reducer: rotatingRoleReducer,
    playerActions: [{ action: assignRole, label: assignLabel }],
    tagPlayers: ({ state }) => state.playerId ? { [state.playerId]: [tag] } : {},
  }
}

/** The first player when nobody has the role yet. */
function getPlayerAfter(players: Player[], playerId: UUID | null): UUID | null {
  if (players.length === 0) return null

  const index = players.findIndex(({ id }) => id === playerId)
  return players[(index + 1) % players.length].id
}
