import { createReducer } from "@reduxjs/toolkit"

import * as actions from "@/games/scorecard/scorecard.actions"
import type { ScorecardState } from "@/games/scorecard/scorecard.types"

const defaultState: ScorecardState = {
  players: {},
}

export const scorecardReducer = createReducer(defaultState, ({ addCase }) => {
  addCase(actions.addPlayer, (state, { payload }) => {
    state.players[payload.id] = {
      id: payload.id,
      name: payload.name,
      score: 0,
    }
  })

  addCase(actions.removePlayer, (state, { payload }) => {
    delete state.players[payload.id]
  })

  addCase(actions.addPoints, (state, { payload }) => {
    state.players[payload.playerId].score += payload.points
  })

  addCase(actions.startNewGame, (state) => {
    for (const player of Object.values(state.players)) {
      player.score = 0
    }
  })
})
