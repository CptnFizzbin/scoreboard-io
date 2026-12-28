import { Paper, Stack, Typography } from "@mui/material"
import type { FC } from "react"

import { Placement } from "@/components/ui/leaderboard/placement.tsx"
import {
  selectLeaderboard,
  selectPlayer,
  selectPlayerStanding,
  selectRoundScore,
} from "@/games/wizard/wizard.selectors.ts"
import type { UUID } from "@/games/wizard/wizard.types.ts"
import { useWizardSelector } from "@/games/wizard/wizard-store.ts"

export const RoundResults: FC = () => {
  const leaderboard = useWizardSelector(selectLeaderboard)

  return (
    <Stack sx={{ gap: 2 }}>
      {leaderboard.map(({ playerId }) => (
        <ResultRow key={playerId} playerId={playerId} />
      ))}
    </Stack>
  )
}

interface ResultRowProps {
  playerId: UUID
}

const ResultRow: FC<ResultRowProps> = ({ playerId }) => {
  const { name, score } = useWizardSelector(selectPlayer(playerId))
  const standing = useWizardSelector(selectPlayerStanding(playerId))
  const roundScore = useWizardSelector(selectRoundScore(playerId)) ?? 0

  return (
    <Stack
      component={Paper}
      direction="row"
      sx={{
        gap: 2,
        padding: 1,
        alignItems: "center",
      }}
    >
      <Placement standing={standing} />
      <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: "bold" }}>
        {name}
      </Typography>
      <Typography
        variant="h5"
        sx={{
          fontWeight: "bold",
          color: roundScore < 0 ? "error.main" : "success.main",
        }}
      >
        {roundScore > 0 ? `+${roundScore}` : roundScore}
      </Typography>
      <Stack sx={{ alignItems: "center", minWidth: "60px" }}>
        <Typography variant="body2" color="textSecondary">
          Total
        </Typography>
        <Typography variant="h6">{score}</Typography>
      </Stack>
    </Stack>
  )
}
