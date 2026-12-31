import { createContext, use } from "react"

import type { GameView } from "@/engine/replay.ts"
import type { AnyGameDefinition, GameNavigation, Player } from "@/engine/schema/game-definition.types.ts"
import type { Leaderboard } from "@/lib/leaderboard.ts"

export interface Game {
  definition: AnyGameDefinition
  /** Everyone in the game, even if they join later than the point being shown. */
  players: Player[]
  hasEnoughPlayers: boolean
  canAddPlayer: boolean
  /** Null until the game has started. */
  view: GameView | null
}

/** A game that has started and has enough players to show its scorecard. */
export interface ActiveGame extends Game {
  view: GameView
  navigation: GameNavigation
  leaderboard: Leaderboard
}

export const GameContext = createContext<Game | null>(null)
export const ActiveGameContext = createContext<ActiveGame | null>(null)

export function useGame(): Game {
  const game = use(GameContext)
  if (!game) throw new Error("useGame must be used inside a GameProvider")
  return game
}

export function useActiveGame(): ActiveGame {
  const game = use(ActiveGameContext)
  if (!game) throw new Error("useActiveGame must be used inside an ActiveGameProvider")
  return game
}
