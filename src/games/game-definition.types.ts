/** One player's counter values for one round, keyed by counter id. */
export type CounterValues = Record<string, number>

export interface GameContext {
  /** Starts at 1 and counts every round played, across all round definitions. */
  round: number
  playerCount: number
}

export interface PhaseContext extends GameContext {
  /** Sums a counter's current-round values across all players. */
  total: (counterId: string) => number
}

export type CounterLimit = number | ((context: GameContext) => number)

export interface CounterDefinition {
  /** Unique within the round. */
  id: string
  label: string
  /** Amounts the buttons add and subtract. Defaults to `[1]`. */
  steps?: number[]
  /** No lower limit when omitted. */
  min?: CounterLimit
  /** No upper limit when omitted. */
  max?: CounterLimit
  /** Value at the start of each round. Defaults to 0. */
  initial?: number
  /** Adds a box for typing an amount to add or subtract. */
  entry?: boolean
}

export interface PhaseDefinition {
  name: string
  /** Label of the button that ends the phase. A phase without one never ends. */
  endLabel?: string
  counters: CounterDefinition[]
  /** Ids of counters from earlier phases of the round, shown read-only. */
  show?: string[]
  /** Text under the round number. Defaults to the phase's name. */
  summary?: (context: PhaseContext) => string
  /** Returns a message to stop the phase from ending, or null to allow it. */
  validate?: (context: PhaseContext) => string | null
}

export type RoundRepeat =
  | number
  | "endless"
  | ((context: Pick<GameContext, "playerCount">) => number)

export interface RoundDefinition {
  /** How many times the round is played. Defaults to 1. */
  repeat?: RoundRepeat
  phases: PhaseDefinition[]
  /** One player's points for the round. Defaults to the sum of their counters. */
  score?: (values: CounterValues) => number
  /** Shows the results screen after the last phase. Defaults to false. */
  results?: boolean
}

export interface GameDefinition {
  id: string
  name: string
  /** Changing this discards the game's existing save. */
  version: number
  players: {
    min: number
    /** No upper limit when omitted. */
    max?: number
  }
  /** Tracks a dealer, who changes every round. Defaults to false. */
  dealer?: boolean
  /** Which total score wins. Defaults to `"highest"`. */
  winner?: "highest" | "lowest"
  rounds: RoundDefinition[]
}

export interface GameIndexEntry {
  id: string
  name: string
  load: () => Promise<GameDefinition>
}
