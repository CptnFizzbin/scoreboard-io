import { createSelector } from "reselect"

import type { ScorecardState } from "@/games/scorecard/scorecard.types"
import { createLeaderboard } from "@/lib/leaderboard"
import type { UUID } from "@/lib/uuid"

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
