import type { UUID } from "@/lib/uuid.ts"

import type { GameDefinition, Player } from "./game-definition.types.ts"

export interface RotatingRoleState {
  playerId: UUID | null
}

type RotatingRole = Required<Pick<
  GameDefinition<RotatingRoleState, "assignRole">,
  "initialState" | "reducer" | "playerActions" | "tagPlayers"
>>

/**
 * Parts of a game definition for a role, such as dealer, that passes to the next
 * player each round and can also be given to a player by hand.
 */
export function rotatingRole({ tag, assignLabel }: { tag: string; assignLabel: string }): RotatingRole {
  return {
    initialState: { playerId: null },
    reducer: (state, event, { players }) => {
      switch (event.type) {
        case "roundStarted":
          return { playerId: getPlayerAfter(players, state.playerId) }
        case "playerRemoved":
          if (event.playerId !== state.playerId) return state
          return { playerId: getPlayerAfter(players, state.playerId) }
        case "assignRole":
          return { playerId: event.playerId }
        default:
          return state
      }
    },
    playerActions: [{ type: "assignRole", label: assignLabel }],
    tagPlayers: ({ state }) => state.playerId ? { [state.playerId]: [tag] } : {},
  }
}

/** The first player when nobody has the role yet. */
function getPlayerAfter(players: Player[], playerId: UUID | null): UUID | null {
  if (players.length === 0) return null

  const index = players.findIndex(({ id }) => id === playerId)
  return players[(index + 1) % players.length].id
}
