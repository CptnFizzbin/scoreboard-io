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
  /** The game's own state. Only its reducer can change it. */
  state: Readonly<State>
}

export interface PhaseContext<State = unknown> extends GameContext<State> {
  /** Every player's counter values for the current round. */
  values: Record<UUID, CounterValues>
  /** Sums a counter's current-round values across all players. */
  total: (counterId: string) => number
}

/** Events the engine sends to every game's reducer. */
export type StandardEvent =
  | { type: "gameStarted" }
  | { type: "roundStarted" }
  | { type: "phaseStarted"; phaseId: string }
  | { type: "counterChanged"; playerId: UUID; counterId: string; value: number }
  | { type: "phaseEnded"; phaseId: string }
  | { type: "roundEnded" }
  | { type: "playerAdded"; playerId: UUID }
  /** Sent just before the player is removed, so the context still includes them. */
  | { type: "playerRemoved"; playerId: UUID }

export type GameEvent<PlayerAction extends string = never, TableAction extends string = never> =
  | StandardEvent
  | { type: PlayerAction; playerId: UUID }
  | { type: TableAction }

/**
 * Returns the game's next state. It must give the same result for the same input,
 * because the engine replays events to rebuild the state.
 */
export type GameReducer<
  State,
  PlayerAction extends string = never,
  TableAction extends string = never,
> = (
  state: Readonly<State>,
  event: GameEvent<PlayerAction, TableAction>,
  context: Omit<PhaseContext, "state">,
) => State

/** A button that sends an event of this type to the game's reducer. */
export interface ActionDefinition<Action extends string> {
  type: Action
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

export interface GameDefinition<
  State = unknown,
  PlayerAction extends string = never,
  TableAction extends string = never,
> {
  id: string
  name: string
  /** Changing this discards the game's existing save. */
  version: number
  players: {
    min: number
    /** No upper limit when omitted. */
    max?: number
  }

  /** Must be plain JSON data. Required when there is a reducer. */
  initialState?: State
  reducer?: GameReducer<State, PlayerAction, TableAction>
  /** Buttons for each player. */
  playerActions?: ActionDefinition<PlayerAction>[]
  /** Buttons for the whole table. */
  tableActions?: ActionDefinition<TableAction>[]

  /** How many rounds are played. */
  rounds: RoundCount<State>
  phases: RoundPhases<State>
  /** Shows a results screen after each round. Defaults to false. */
  results?: boolean

  /** One player's points for a round. Defaults to the sum of their counters. */
  score?: (values: CounterValues, context: GameContext<State>) => number
  /** Which total score wins. Defaults to `"highest"`. */
  winner?: "highest" | "lowest"
  /** Returns labels to show beside players' names, such as "Dealer". */
  tagPlayers?: (context: GameContext<State>) => PlayerTags
}

/** A definition whose state and actions are only known to the game itself. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyGameDefinition = GameDefinition<any, any, any>

/** How screens move through any game. */
export interface GameNavigation {
  round: number
  phase: PhaseDefinition | "results" | "finished"
  canGoBack: boolean
  /** Returns the message from `validate` if the phase could not end, or null. */
  next: () => string | null
  back: () => void
}
