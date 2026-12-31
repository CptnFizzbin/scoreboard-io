import { createSelector } from "reselect"

import { createLeaderboard } from "@/lib/leaderboard.ts"
import type { UUID } from "@/lib/uuid.ts"

import type { ScorecardState } from "./scorecard.types.ts"

export const selectPlayers = (state: ScorecardState) => state.players

export const selectPlayersArray = createSelector([selectPlayers], (players) =>
  Object.values(players))

export const selectPlayer = (playerId: UUID) => {
  return (state: ScorecardState) => state.players[playerId]
}

export const selectLeaderboard = createSelector(
  [selectPlayersArray],
  (players) => createLeaderboard(players),
)

export const selectPlayerStanding = (playerId: UUID) => {
  return createSelector([selectLeaderboard], (leaderboard) => {
    return leaderboard.getPlacement(playerId)
  })
}
