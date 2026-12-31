import { createReducer } from "@reduxjs/toolkit"

import * as actions from "./scorecard.actions.ts"
import type { ScorecardState } from "./scorecard.types.ts"

const defaultState: ScorecardState = {
  players: {},
}

export const scorecardReducer = createReducer(defaultState, (builder) => {
  builder.addCase(actions.addPlayer, (state, { payload }) => {
    state.players[payload.id] = {
      id: payload.id,
      name: payload.name,
      score: 0,
    }
  })

  builder.addCase(actions.removePlayer, (state, { payload }) => {
    delete state.players[payload.id]
  })

  builder.addCase(actions.addPoints, (state, { payload }) => {
    state.players[payload.playerId].score += payload.points
  })

  builder.addCase(actions.startNewGame, (state) => {
    for (const player of Object.values(state.players)) {
      player.score = 0
    }
  })
})
