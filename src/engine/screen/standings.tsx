import { Paper, Stack, Typography } from "@mui/material"
import type { FC } from "react"

import { Placement } from "@/components/ui/leaderboard/placement.tsx"

import { useActiveGame } from "./game-context.ts"

interface StandingsProps {
  showRoundPoints: boolean
}

export const Standings: FC<StandingsProps> = ({ showRoundPoints }) => {
  const { leaderboard, view: { players, roundPoints } } = useActiveGame()

  return (
    <Stack sx={{ gap: 2 }}>
      {leaderboard.map(({ playerId, placement, score }) => (
        <Stack
          key={playerId}
          component={Paper}
          direction="row"
          sx={{ gap: 2, padding: 1, alignItems: "center" }}
        >
          <Placement standing={placement} />
          <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: "bold" }}>
            {players.find(({ id }) => id === playerId)?.name}
          </Typography>
          {showRoundPoints && <RoundPoints points={roundPoints[playerId] ?? 0} />}
          <Stack sx={{ alignItems: "center", minWidth: "60px" }}>
            <Typography variant="body2" color="textSecondary">
              Total
            </Typography>
            <Typography variant="h6">{score}</Typography>
          </Stack>
        </Stack>
      ))}
    </Stack>
  )
}

const RoundPoints: FC<{ points: number }> = ({ points }) => {
  return (
    <Typography
      variant="h5"
      sx={{ fontWeight: "bold", color: points < 0 ? "error.main" : "success.main" }}
    >
      {points > 0 ? `+${points}` : points}
    </Typography>
  )
}
