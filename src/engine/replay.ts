import type { UnknownAction } from "@reduxjs/toolkit"

import type { UUID } from "@/lib/uuid.ts"

import type { Position, RecordedEvent, SavedGame } from "./saved-game.types.ts"
import type {
  AnyGameDefinition,
  CounterDefinition,
  CounterLimit,
  CounterValues,
  EventContext,
  GameBehaviour,
  PhaseContext,
  PhaseDefinition,
  Player,
} from "./schema/game-definition.types.ts"
import * as gameEvents from "./schema/game-events.ts"

export interface GameView {
  round: number
  /** The current round's phases. */
  phases: PhaseDefinition[]
  phase: PhaseDefinition | "results" | "finished"
  /** Includes players who were removed later, as the game's functions need them. */
  context: PhaseContext
  /** Players to show at this point in the game. */
  players: Player[]
  /** Each player's points for the current round, once it has ended or while it counts live. */
  roundPoints: Record<UUID, number>
  totals: Record<UUID, number>
  tags: Record<UUID, string[]>
  /** One state per behaviour, in the order of `getBehaviours`. */
  states: unknown[]
}

/** The game itself, followed by its features. */
export const getBehaviours = (definition: AnyGameDefinition): GameBehaviour[] =>
  [definition, ...(definition.features ?? [])]

export function getActivePlayers({ players, steps }: SavedGame): Player[] {
  const removedIds = new Set(
    steps
      .flatMap(({ events }) => events)
      .filter(({ kind }) => kind === "playerRemoved")
      .map(({ playerId }) => playerId),
  )
  return players.filter(({ id }) => !removedIds.has(id))
}

export const hasStarted = ({ players }: AnyGameDefinition, saved: SavedGame) =>
  saved.startingPlayerIds.length >= players.min

export const hasEnoughPlayers = ({ players }: AnyGameDefinition, saved: SavedGame) =>
  getActivePlayers(saved).length >= players.min

export const canAddPlayer = ({ players }: AnyGameDefinition, saved: SavedGame) =>
  getActivePlayers(saved).length < (players.max ?? Infinity)

/**
 * Rebuilds the game at the given position by running everything recorded up to it.
 * Null when the game has not started yet.
 */
export function replay(
  definition: AnyGameDefinition,
  saved: SavedGame,
  position: Position = saved.position,
): GameView | null {
  if (!hasStarted(definition, saved)) return null

  const behaviours = getBehaviours(definition)
  let states = behaviours.map(({ reducer }): unknown => reducer?.(undefined, { type: "init" }))
  let round = 1
  let phases: PhaseDefinition[] = []
  let players = saved.players.filter(({ id }) => saved.startingPlayerIds.includes(id))
  let values: Record<UUID, CounterValues> = {}
  let roundPoints: Record<UUID, number> = {}
  const totals: Record<UUID, number> = {}

  const getEventContext = (): EventContext =>
    ({ round, playerCount: players.length, players, values })

  const getContext = (): PhaseContext => {
    const context = getEventContext()
    return {
      ...context,
      state: states[0],
      total: (counterId) =>
        Object.values(context.values).reduce((sum, counters) => sum + (counters[counterId] ?? 0), 0),
    }
  }

  const send = (event: UnknownAction) => {
    states = behaviours.map(({ reducer }, index) => reducer?.(states[index], event))
  }

  const applyEvent = (event: RecordedEvent) => {
    switch (event.kind) {
      case "counterChanged": {
        const { playerId, counterId, value } = event
        if (!(playerId in values)) return
        values = { ...values, [playerId]: { ...values[playerId], [counterId]: value } }
        send(gameEvents.counterChanged({ playerId, counterId, value, context: getEventContext() }))
        return
      }
      case "playerAdded": {
        const { playerId } = event
        players = [...players, ...saved.players.filter(({ id }) => id === playerId)]
        values = { ...values, [playerId]: getInitialValues(phases) }
        send(gameEvents.playerAdded({ playerId, context: getEventContext() }))
        return
      }
      case "playerRemoved": {
        const { playerId } = event
        send(gameEvents.playerRemoved({ playerId, context: getEventContext() }))
        players = players.filter(({ id }) => id !== playerId)
        values = Object.fromEntries(Object.entries(values).filter(([id]) => id !== playerId))
        return
      }
      case "action": {
        const action = createGameAction(definition, event, getEventContext())
        if (action) send(action)
      }
    }
  }

  const applyStep = (stepId: string) => {
    saved.steps
      .find((step) => step.round === round && step.stepId === stepId)
      ?.events.forEach(applyEvent)
  }

  const scoreRound = () => {
    const context = getContext()
    const { score = sumValues } = definition
    roundPoints = Object.fromEntries(
      Object.entries(values).map(([id, counters]) => [id, score(counters, context)]),
    )
    for (const { id } of players) {
      totals[id] = (totals[id] ?? 0) + roundPoints[id]
    }
  }

  const createView = (phase: GameView["phase"]): GameView => {
    const context = getContext()
    const activePlayers = getActivePlayers(saved)
    return {
      round,
      phases,
      phase,
      context,
      players: activePlayers.filter(({ id }) => players.some((player) => player.id === id)),
      roundPoints,
      totals,
      tags: getTags(behaviours, states, context),
      states,
    }
  }

  send(gameEvents.gameStarted({ context: getEventContext() }))

  for (; ; round++) {
    const isPositionRound = round >= position.round

    values = Object.fromEntries(players.map(({ id }) => [id, {}]))
    roundPoints = {}
    send(gameEvents.roundStarted({ context: getEventContext() }))
    phases = resolvePhases(definition, getContext())
    values = Object.fromEntries(players.map(({ id }) => [id, getInitialValues(phases)]))

    for (const [index, phase] of phases.entries()) {
      send(gameEvents.phaseStarted({ phaseId: phase.id, context: getEventContext() }))
      applyStep(phase.id)

      if (isPositionRound && index === position.step) {
        if (!phase.endLabel) scoreRound()
        return createView(phase)
      }

      send(gameEvents.phaseEnded({ phaseId: phase.id, context: getEventContext() }))
    }

    send(gameEvents.roundEnded({ context: getEventContext() }))
    scoreRound()

    applyStep("results")
    if (isPositionRound && position.step !== "finished") return createView("results")

    applyStep("finished")
    if (isPositionRound) return createView("finished")
  }
}

/** Whether the game ends after the view's round. Only final once the round has ended. */
export function isLastRound({ rounds }: AnyGameDefinition, { round, context }: GameView): boolean {
  if (rounds === "endless") return false
  return round >= Math.floor(typeof rounds === "function" ? rounds(context) : rounds)
}

/** Why the current phase cannot end, or null when it can. */
export function getBlockingMessage({ phase, context }: GameView): string | null {
  if (typeof phase === "string") return null
  return phase.validate?.(context) ?? null
}

export function getCounterLimits({ min, max }: CounterDefinition, { context }: GameView) {
  const resolve = (limit: CounterLimit) => typeof limit === "function" ? limit(context) : limit
  return { min: resolve(min ?? -Infinity), max: resolve(max ?? Infinity) }
}

/** Whether running an action would change any state, such as making the dealer the dealer. */
export function wouldChangeState(
  definition: AnyGameDefinition,
  { states, context }: GameView,
  event: { type: string; playerId?: UUID },
): boolean {
  const { round, playerCount, players, values } = context
  const action = createGameAction(definition, event, { round, playerCount, players, values })
  if (!action) return false

  return getBehaviours(definition)
    .some(({ reducer }, index) => reducer && reducer(states[index], action) !== states[index])
}

export const getPlayerActions = (definition: AnyGameDefinition) =>
  getFeaturesFirst(definition).flatMap(({ playerActions = [] }) => playerActions)

export const getTableActions = (definition: AnyGameDefinition) =>
  getFeaturesFirst(definition).flatMap(({ tableActions = [] }) => tableActions)

const getFeaturesFirst = (definition: AnyGameDefinition): GameBehaviour[] =>
  [...(definition.features ?? []), definition]

function createGameAction(
  definition: AnyGameDefinition,
  { type, playerId }: { type: string; playerId?: UUID },
  context: EventContext,
): UnknownAction | undefined {
  if (playerId) {
    const button = getPlayerActions(definition).find(({ action }) => action.type === type)
    return button?.action({ playerId, context })
  }

  const button = getTableActions(definition).find(({ action }) => action.type === type)
  return button?.action({ context })
}

function resolvePhases({ phases }: AnyGameDefinition, context: PhaseContext): PhaseDefinition[] {
  return typeof phases === "function" ? phases(context.round, context) : phases
}

const getInitialValues = (phases: PhaseDefinition[]): CounterValues =>
  Object.fromEntries(
    phases.flatMap(({ counters }) => counters.map(({ id, initial = 0 }) => [id, initial])),
  )

const sumValues = (values: CounterValues) =>
  Object.values(values).reduce((sum, value) => sum + value, 0)

function getTags(behaviours: GameBehaviour[], states: unknown[], context: PhaseContext) {
  const [gameTags, ...featureTags] = behaviours.map(({ tagPlayers }, index) =>
    tagPlayers?.({ ...context, state: states[index] }) ?? {})

  const tags: Record<UUID, string[]> = {}
  for (const { id } of context.players) {
    tags[id] = [...featureTags, gameTags].flatMap((playerTags) => playerTags[id] ?? [])
  }
  return tags
}
