import Stack from "@mui/material/Stack"
import type { FC } from "react"

import { selectPlayerIds } from "@/games/wizard/wizard.selectors.ts"
import { useWizardSelector } from "@/games/wizard/wizard-store.ts"

import { PlayerCard } from "./player-card.tsx"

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
