import type { ActionCreatorWithPayload, Reducer } from "@reduxjs/toolkit"

import type { UUID } from "@/lib/uuid.ts"

/** One player's counter values for one round, keyed by counter id. */
export type CounterValues = Record<string, number>

export interface Player {
  id: UUID
  name: string
}

export interface GameContext<State = unknown> {
  /** Starts at 1. */
  round: number
  playerCount: number
  /** In the order they were added. */
  players: Player[]
  /** The state of the game or feature being called. Only its reducer can change it. */
  state: State
}

export interface PhaseContext<State = unknown> extends GameContext<State> {
  /** Every player's counter values for the current round. */
  values: Record<UUID, CounterValues>
  /** Sums a counter's current-round values across all players. */
  total: (counterId: string) => number
}

/** What reducers know about the game when an event happens. */
export type EventContext = Omit<PhaseContext, "state" | "total">

export interface GameEventPayload {
  context: EventContext
}

export interface PlayerEventPayload extends GameEventPayload {
  playerId: UUID
}

/** A button that dispatches an action to the game's reducer. */
export interface ActionButton<Payload extends GameEventPayload> {
  /** Made with Redux Toolkit's `createAction` or `createSlice`. */
  action: ActionCreatorWithPayload<Payload>
  label: string
}

/** Labels by player id. Players without tags can be left out. */
export type PlayerTags = Record<UUID, string[]>

export type CounterLimit<State = unknown> = number | ((context: GameContext<State>) => number)

export interface CounterDefinition<State = unknown> {
  /** Unique within the round. */
  id: string
  label: string
  /** Amounts the buttons add and subtract. Defaults to `[1]`. */
  steps?: number[]
  /** No lower limit when omitted. */
  min?: CounterLimit<State>
  /** No upper limit when omitted. */
  max?: CounterLimit<State>
  /** Value at the start of each round. Defaults to 0. */
  initial?: number
  /** Adds a box for typing an amount to add or subtract. */
  entry?: boolean
}

export interface PhaseDefinition<State = unknown> {
  /** Unique within the round. */
  id: string
  name: string
  /** Label of the button that ends the phase. A phase without one never ends. */
  endLabel?: string
  counters: CounterDefinition<State>[]
  /** Ids of counters from earlier phases of the round, shown read-only. */
  show?: string[]
  /** Text under the round number. Defaults to the phase's name. */
  summary?: (context: PhaseContext<State>) => string
  /** Returns a message to stop the phase from ending, or null to allow it. */
  validate?: (context: PhaseContext<State>) => string | null
}

export type RoundCount<State = unknown> =
  | number
  | "endless"
  | ((context: Omit<GameContext<State>, "round">) => number)

/** The same phases every round, or a function returning a given round's phases. */
export type RoundPhases<State = unknown> =
  | PhaseDefinition<State>[]
  | ((round: number, context: Omit<GameContext<State>, "round">) => PhaseDefinition<State>[])

/** State and behaviour that a game or a feature can add. */
export interface GameBehaviour<State = unknown> {
  /**
   * Handles the events in `game-events.ts` and the game's own actions. Its state must be plain
   * JSON data, and it must be pure, because the engine replays events to rebuild the state.
   */
  reducer?: Reducer<State>
  /** Buttons for each player. */
  playerActions?: ActionButton<PlayerEventPayload>[]
  /** Buttons for the whole table. */
  tableActions?: ActionButton<GameEventPayload>[]
  /** Returns labels to show beside players' names, such as "Dealer". */
  tagPlayers?: (context: GameContext<State>) => PlayerTags
}

/** Behaviour that games can share. Its state is separate from the game's and other features'. */
export interface GameFeature<State = unknown> extends GameBehaviour<State> {
  /** Unique within the game. */
  id: string
}

/** A feature whose state type is only known to the feature itself. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyGameFeature = GameFeature<any>

export interface GameDefinition<State = unknown> extends GameBehaviour<State> {
  id: string
  name: string
  /** URL of the cover art on the home screen. Shows a generic cover when omitted. */
  cover?: string
  /** Changing this discards the game's existing save. */
  version: number
  players: {
    min: number
    /** No upper limit when omitted. */
    max?: number
  }

  /** Shared behaviour to add, such as a dealer. */
  features?: AnyGameFeature[]

  /** How many rounds are played. */
  rounds: RoundCount<State>
  phases: RoundPhases<State>
  /** Shows a results screen after each round. Defaults to false. */
  results?: boolean

  /** One player's points for a round. Defaults to the sum of their counters. */
  score?: (values: CounterValues, context: GameContext<State>) => number
  /** Which total score wins. Defaults to `"highest"`. */
  winner?: "highest" | "lowest"
}

/** A definition whose state type is only known to the game itself. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyGameDefinition = GameDefinition<any>

/** How screens move through any game. */
export interface GameNavigation {
  round: number
  phase: PhaseDefinition | "results" | "finished"
  canGoBack: boolean
  /** Returns the message from `validate` if the phase could not end, or null. */
  next: () => string | null
  back: () => void
}
