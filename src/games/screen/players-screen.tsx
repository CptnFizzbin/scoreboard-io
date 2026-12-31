import { Button, Chip } from "@mui/material"
import { useNavigate } from "@tanstack/react-router"
import type { FC } from "react"

import { PlayerManager } from "@/components/ui/players/player-manager.tsx"
import { useGameDispatch } from "@/games/engine/game-store.ts"
import { getPlayerActions, wouldChangeState } from "@/games/engine/replay.ts"
import { addPlayer, removePlayer, runAction } from "@/games/engine/saved-game.actions.ts"
import type { UUID } from "@/lib/uuid.ts"

import { useGame } from "./game-context.ts"

export const PlayersScreen: FC = () => {
  const { definition, players, canAddPlayer } = useGame()
  const dispatch = useGameDispatch()
  const navigate = useNavigate()

  return (
    <PlayerManager
      players={players}
      canAdd={canAddPlayer}
      onBack={() => navigate({ to: "/games/$game", params: { game: definition.id } })}
      onAdd={(name) => dispatch(addPlayer({ id: crypto.randomUUID(), name }))}
      onRemove={(id) => dispatch(removePlayer({ id }))}
      renderActions={(playerId) => <PlayerActions playerId={playerId} />}
    />
  )
}

const PlayerActions: FC<{ playerId: UUID }> = ({ playerId }) => {
  const { definition, view } = useGame()
  const dispatch = useGameDispatch()

  // Actions need a game that has started, at a point where the player is in it
  if (!view?.players.some(({ id }) => id === playerId)) return null

  return (
    <>
      {view.tags[playerId]?.map((tag) => (
        <Chip key={tag} label={tag} size="small" color="info" />
      ))}
      {getPlayerActions(definition)
        .filter(({ action: { type } }) => wouldChangeState(definition, view, { type, playerId }))
        .map(({ action: { type }, label }) => (
          <Button key={type} onClick={() => dispatch(runAction({ type, playerId }))}>
            {label}
          </Button>
        ))}
    </>
  )
}
