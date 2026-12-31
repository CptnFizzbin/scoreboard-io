import type { Reducer } from "@reduxjs/toolkit"
import { createReducer, current } from "@reduxjs/toolkit"

import type { UUID } from "@/lib/uuid.ts"

import {
  canAddPlayer,
  getActivePlayers,
  getBlockingMessage,
  getCounterLimits,
  hasEnoughPlayers,
  hasStarted,
  isLastRound,
  replay,
} from "./replay.ts"
import * as actions from "./saved-game.actions.ts"
import type { Position, RecordedEvent, SavedGame } from "./saved-game.types.ts"
import type { AnyGameDefinition } from "./schema/game-definition.types.ts"

const FIRST_POSITION: Position = { round: 1, step: 0 }

const defaultState: SavedGame = {
  players: [],
  startingPlayerIds: [],
  position: FIRST_POSITION,
  steps: [],
}

export function createSavedGameReducer(definition: AnyGameDefinition): Reducer<SavedGame> {
  return createReducer(defaultState, (builder) => {
    builder.addCase(actions.addPlayer, (state, { payload }) => {
      const saved = current(state)
      if (!canAddPlayer(definition, saved)) return

      state.players.push(payload)
      if (hasStarted(definition, saved)) {
        record(state, getJoiningStepId(definition, saved), { kind: "playerAdded", playerId: payload.id })
      } else {
        state.startingPlayerIds.push(payload.id)
      }
    })

    builder.addCase(actions.removePlayer, (state, { payload }) => {
      const saved = current(state)
      if (hasStarted(definition, saved)) {
        record(state, getStepId(definition, saved), { kind: "playerRemoved", playerId: payload.id })
      } else {
        state.players = state.players.filter(({ id }) => id !== payload.id)
        state.startingPlayerIds = state.startingPlayerIds.filter((id) => id !== payload.id)
      }
    })

    builder.addCase(actions.changeCounter, (state, { payload }) => {
      const { playerId, counterId, amount } = payload
      const view = replay(definition, current(state))
      if (!view || typeof view.phase === "string" || !(playerId in view.context.values)) return

      const counter = view.phase.counters.find(({ id }) => id === counterId)
      if (!counter) return

      const { min, max } = getCounterLimits(counter, view)
      const value = Math.max(min, Math.min(max, view.context.values[playerId][counterId] + amount))
      record(state, view.phase.id, { kind: "counterChanged", playerId, counterId, value })
    })

    builder.addCase(actions.runAction, (state, { payload }) => {
      const saved = current(state)
      if (!hasStarted(definition, saved)) return

      record(state, getStepId(definition, saved), { kind: "action", ...payload })
    })

    builder.addCase(actions.goNext, (state) => {
      state.position = getNextPosition(definition, current(state))
    })

    builder.addCase(actions.goBack, (state) => {
      state.position = getPreviousPosition(definition, current(state))
    })

    builder.addCase(actions.startNewGame, (state) => {
      const players = getActivePlayers(current(state))
      return { ...defaultState, players, startingPlayerIds: players.map(({ id }) => id) }
    })
  })
}

export const canGoBack = ({ round, step }: Position) => round > 1 || step !== 0

function getNextPosition(definition: AnyGameDefinition, saved: SavedGame): Position {
  const { position } = saved
  const { round, step } = position
  const view = replay(definition, saved)
  if (!view || !hasEnoughPlayers(definition, saved) || step === "finished") return position

  if (typeof view.phase !== "string" && typeof step === "number") {
    if (!view.phase.endLabel || getBlockingMessage(view) !== null) return position
    if (step + 1 < view.phases.length) return { round, step: step + 1 }
    if (definition.results) return { round, step: "results" }
  }

  // The number of rounds can depend on state, so it is read after the round has ended
  const endedRound = replay(definition, saved, { round, step: "results" })
  if (endedRound && isLastRound(definition, endedRound)) return { round, step: "finished" }
  return { round: round + 1, step: 0 }
}

function getPreviousPosition(definition: AnyGameDefinition, saved: SavedGame): Position {
  const { position } = saved
  const { round, step } = position
  if (!canGoBack(position)) return position
  if (typeof step === "number" && step > 0) return { round, step: step - 1 }

  const previousRound = step === 0 ? round - 1 : round
  if (step !== "results" && definition.results) return { round: previousRound, step: "results" }

  const view = replay(definition, saved, { round: previousRound, step: "results" })
  return { round: previousRound, step: (view?.phases.length ?? 1) - 1 }
}

function getStepId(definition: AnyGameDefinition, saved: SavedGame): string {
  const phase = replay(definition, saved)?.phase ?? "results"
  return typeof phase === "string" ? phase : phase.id
}

/** Players join from the start of the round, so that going back a phase still includes them. */
function getJoiningStepId(definition: AnyGameDefinition, saved: SavedGame): string {
  const view = replay(definition, saved)
  return view && typeof view.phase !== "string" ? view.phases[0].id : getStepId(definition, saved)
}

function record(state: SavedGame, stepId: string, event: RecordedEvent) {
  const { round } = state.position
  let step = state.steps.find((recorded) => recorded.round === round && recorded.stepId === stepId)
  if (!step) {
    state.steps.push({ round, stepId, events: [] })
    step = state.steps[state.steps.length - 1]
  }

  if (event.kind === "counterChanged") {
    step.events = step.events.filter((recorded) => !isSameCounter(recorded, event))
  }
  step.events.push(event)
}

const isSameCounter = (
  event: RecordedEvent,
  { playerId, counterId }: { playerId: UUID; counterId: string },
) => event.kind === "counterChanged" && event.playerId === playerId && event.counterId === counterId
