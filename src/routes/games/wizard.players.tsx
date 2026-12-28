import { Button } from "@mui/material"
import { createFileRoute, useNavigate } from "@tanstack/react-router"
import type { FC } from "react"

import { PlayerManager } from "@/components/ui/players/player-manager.tsx"
import { DealerChip } from "@/games/wizard/players/dealer-chip.tsx"
import {
  addPlayer,
  removePlayer,
  setDealer,
} from "@/games/wizard/wizard.actions.ts"
import {
  selectDealer,
  selectPlayersArray,
} from "@/games/wizard/wizard.selectors.ts"
import type { UUID } from "@/games/wizard/wizard.types.ts"
import {
  useWizardDispatch,
  useWizardSelector,
} from "@/games/wizard/wizard-store.ts"

export const Route = createFileRoute("/games/wizard/players")({
  component: RouteComponent,
})

function RouteComponent() {
  const navigate = useNavigate({ from: "/games/wizard" })
  const dispatch = useWizardDispatch()
  const players = useWizardSelector(selectPlayersArray)

  return (
    <PlayerManager
      players={players}
      onBack={() => navigate({ to: "/games/wizard" })}
      onAdd={(name) => dispatch(addPlayer({ id: crypto.randomUUID(), name }))}
      onRemove={(playerId) => dispatch(removePlayer({ id: playerId }))}
      renderActions={(playerId) => <DealerAction playerId={playerId} />}
    />
  )
}

const DealerAction: FC<{ playerId: UUID }> = ({ playerId }) => {
  const isDealer = useWizardSelector(selectDealer) === playerId
  const dispatch = useWizardDispatch()

  if (isDealer) return <DealerChip />

  return (
    <Button onClick={() => dispatch(setDealer({ playerId }))}>
      Make Dealer
    </Button>
  )
}
