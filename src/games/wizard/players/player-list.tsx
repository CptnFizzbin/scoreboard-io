import Stack from "@mui/material/Stack"
import type { FC } from "react"

import { PlayerCard } from "@/games/wizard/players/player-card"
import { useWizardSelector } from "@/games/wizard/wizard-store"
import { selectPlayerIds } from "@/games/wizard/wizard.selectors"

export const PlayerList: FC = () => {
  const playerIds = useWizardSelector(selectPlayerIds)

  return (
    <Stack
      sx={{
        gap: 2,
      }}
    >
      {Array.from(playerIds).map((playerId) => (
        <PlayerCard key={playerId} playerId={playerId} />
      ))}
    </Stack>
  )
}
