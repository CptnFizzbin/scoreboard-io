import { createReducer } from "@reduxjs/toolkit"

import { calcRoundScore } from "@/games/wizard/score/calc-round-score"
import * as actions from "@/games/wizard/wizard.actions"
import type {
  Player,
  RoundHistory,
  UUID,
  WizardState,
} from "@/games/wizard/wizard.types"

const defaultState: WizardState = {
  round: 1,
  phase: "bidding",
  dealer: null,
  players: {},
  history: {},
}

export const wizardReducer = createReducer(defaultState, ({ addCase }) => {
  addCase(actions.setPlayers, (state, { payload }) => {
    const players: Player[] = payload.map((player) => ({
      id: player.id,
      name: player.name,
      score: 0,
      tricks: 0,
      bid: 0,
    }))

    state.players = Object.fromEntries(
      players.map((player) => [player.id, player]),
    )
  })

  addCase(actions.setDealer, (state, { payload }) => {
    state.dealer = payload.playerId
  })

  addCase(actions.addPlayer, (state, { payload }) => {
    state.players[payload.id] = {
      id: payload.id,
      name: payload.name,
      score: 0,
      tricks: 0,
      bid: 0,
    }

    const dealer = state.dealer && state.players[state.dealer]
    if (!dealer) {
      state.dealer = getNextDealer(state)
    }
  })

  addCase(actions.removePlayer, (state, { payload }) => {
    if (state.dealer === payload.id) {
      state.dealer = getNextDealer(state)
    }

    delete state.players[payload.id]
  })

  addCase(actions.startNewGame, (state) => {
    state.round = 1
    state.phase = "bidding"
    state.history = {}

    for (const player of Object.values(state.players)) {
      player.bid = 0
      player.tricks = 0
      player.score = 0
    }

    state.dealer = getNextDealer(state)
  })

  addCase(actions.setBid, (state, { payload }) => {
    state.players[payload.playerId].bid = payload.bid
  })

  addCase(actions.setTricks, (state, { payload }) => {
    state.players[payload.playerId].tricks = payload.tricks
  })

  addCase(actions.endBidding, (state) => {
    if (state.phase !== "bidding") return

    state.phase = "play"
  })

  addCase(actions.backToBidding, (state) => {
    if (state.phase !== "play") return

    state.phase = "bidding"
  })

  addCase(actions.endRound, (state) => {
    // Guards against a round being scored twice
    if (state.phase === "results") return

    const history: RoundHistory = {}

    for (const player of Object.values(state.players)) {
      const { bid, tricks } = player
      const score = player.score + calcRoundScore(bid, tricks)

      history[player.id] = { bid, tricks, score }
      player.score = score
    }

    state.history[state.round] = history
    state.phase = "results"
  })

  addCase(actions.nextRound, (state) => {
    if (state.phase !== "results") return

    for (const player of Object.values(state.players)) {
      player.bid = 0
      player.tricks = 0
    }

    state.round += 1
    state.phase = "bidding"
    state.dealer = getNextDealer(state)
  })
})

function getNextDealer(state: WizardState): UUID | null {
  const playerIds = Object.values(state.players).map((player) => player.id)

  if (playerIds.length === 0) return null
  if (state.dealer === null) return playerIds[0]

  let nextDealerIndex = playerIds.indexOf(state.dealer) + 1
  if (nextDealerIndex >= playerIds.length) {
    nextDealerIndex = 0
  }

  return playerIds[nextDealerIndex]
}
