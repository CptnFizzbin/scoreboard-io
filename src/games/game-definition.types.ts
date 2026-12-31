import type { UUID } from "@/lib/uuid.ts"

/** One player's counter values for one round, keyed by counter id. */
export type CounterValues = Record<string, number>

export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue }

/**
 * Reads and writes the game's own state, which is shared by all rounds and players.
 * Definition functions can run any number of times, so repeating a write must be harmless.
 */
export interface GameStateAccess {
  /** Undefined until the key is set. */
  getState: (key: string) => JsonValue | undefined
  setState: (key: string, value: JsonValue) => void
}

export interface GameContext extends GameStateAccess {
  /** Starts at 1. */
  round: number
  playerCount: number
}

export interface PhaseContext extends GameContext {
  /** Sums a counter's current-round values across all players. */
  total: (counterId: string) => number
}

export interface TagContext extends GameContext {
  /** In the order they were added. */
  players: { id: UUID; name: string }[]
}

/** Labels by player id. Players without tags can be left out. */
export type PlayerTags = Record<UUID, string[]>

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

export type RoundCount =
  | number
  | "endless"
  | ((context: Omit<GameContext, "round">) => number)

/** The same phases every round, or a function returning a given round's phases. */
export type RoundPhases =
  | PhaseDefinition[]
  | ((round: number, state: GameStateAccess) => PhaseDefinition[])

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
  /** Returns labels to show beside players' names, such as "First Player". */
  tagPlayers?: (context: TagContext) => PlayerTags
  /** Which total score wins. Defaults to `"highest"`. */
  winner?: "highest" | "lowest"
  /** How many rounds are played. */
  rounds: RoundCount
  phases: RoundPhases
  /** One player's points for a round. Defaults to the sum of their counters. */
  score?: (values: CounterValues, context: GameContext) => number
  /** Shows a results screen after each round. Defaults to false. */
  results?: boolean
}
