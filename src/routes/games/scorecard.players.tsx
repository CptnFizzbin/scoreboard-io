import { createFileRoute, useNavigate } from "@tanstack/react-router"

import { PlayerManager } from "@/components/ui/players/player-manager.tsx"
import {
  addPlayer,
  removePlayer,
} from "@/games/scorecard/scorecard.actions.ts"
import { selectPlayersArray } from "@/games/scorecard/scorecard.selectors.ts"
import {
  useScorecardDispatch,
  useScorecardSelector,
} from "@/games/scorecard/scorecard-store.ts"

export const Route = createFileRoute("/games/scorecard/players")({
  component: RouteComponent,
})

function RouteComponent() {
  const navigate = useNavigate({ from: "/games/scorecard" })
  const dispatch = useScorecardDispatch()
  const players = useScorecardSelector(selectPlayersArray)

  return (
    <PlayerManager
      players={players}
      onBack={() => navigate({ to: "/games/scorecard" })}
      onAdd={(name) => dispatch(addPlayer({ id: crypto.randomUUID(), name }))}
      onRemove={(playerId) => dispatch(removePlayer({ id: playerId }))}
    />
  )
}
