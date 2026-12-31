import type { FC, PropsWithChildren, ReactNode } from "react"
import { useMemo } from "react"
import { Provider } from "react-redux"
import { PersistGate } from "redux-persist/integration/react"

import { getGameStore, useGameDispatch, useGameSelector } from "@/games/engine/game-store.ts"
import {
  canAddPlayer,
  getActivePlayers,
  getBlockingMessage,
  hasEnoughPlayers,
  replay,
} from "@/games/engine/replay.ts"
import { goBack, goNext } from "@/games/engine/saved-game.actions.ts"
import { canGoBack } from "@/games/engine/saved-game.reducer.ts"
import type { AnyGameDefinition, GameNavigation } from "@/games/game-definition.types.ts"
import { createLeaderboard } from "@/lib/leaderboard.ts"

import type { ActiveGame, Game } from "./game-context.ts"
import { ActiveGameContext, GameContext, useGame } from "./game-context.ts"

type GameProviderProps = PropsWithChildren<{
  definition: AnyGameDefinition
}>

export const GameProvider: FC<GameProviderProps> = ({ definition, children }) => {
  const { store, persistor } = getGameStore(definition)

  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <GameContextProvider definition={definition}>{children}</GameContextProvider>
      </PersistGate>
    </Provider>
  )
}

const GameContextProvider: FC<GameProviderProps> = ({ definition, children }) => {
  // Everything shown is calculated from the whole saved game, so any change needs a render
  const saved = useGameSelector((state) => state, {
    devModeChecks: { identityFunctionCheck: "never" },
  })

  const game = useMemo((): Game => ({
    definition,
    players: getActivePlayers(saved),
    hasEnoughPlayers: hasEnoughPlayers(definition, saved),
    canAddPlayer: canAddPlayer(definition, saved),
    view: replay(definition, saved),
  }), [definition, saved])

  return <GameContext value={game}>{children}</GameContext>
}

type ActiveGameProviderProps = PropsWithChildren<{
  /** Shown until the game has enough players. */
  fallback: ReactNode
}>

export const ActiveGameProvider: FC<ActiveGameProviderProps> = ({ fallback, children }) => {
  const game = useGame()
  const position = useGameSelector((state) => state.position)
  const dispatch = useGameDispatch()

  const { definition, view } = game
  if (!view || !game.hasEnoughPlayers) return fallback

  const navigation: GameNavigation = {
    round: view.round,
    phase: view.phase,
    canGoBack: canGoBack(position),
    next: () => {
      const message = getBlockingMessage(view)
      if (message === null) dispatch(goNext())
      return message
    },
    back: () => void dispatch(goBack()),
  }

  const leaderboard = createLeaderboard(
    view.players.map(({ id }) => ({ id, score: view.totals[id] ?? 0 })),
    definition.winner,
  )

  const activeGame: ActiveGame = { ...game, view, navigation, leaderboard }
  return <ActiveGameContext value={activeGame}>{children}</ActiveGameContext>
}
