import Box from "@mui/material/Box"
import Divider from "@mui/material/Divider"
import Paper from "@mui/material/Paper"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import type { FC } from "react"

import { Counter } from "@/components/ui/counters/counter.tsx"
import { Placement } from "@/components/ui/leaderboard/placement.tsx"
import { BidCounter } from "@/games/wizard/bids/bid-counter.tsx"
import { ScoreCounter } from "@/games/wizard/score/score-counter.tsx"
import { TricksCounter } from "@/games/wizard/tricks/tricks-counter.tsx"
import {
  selectDealer,
  selectPhase,
  selectPlayer,
  selectPlayerStanding,
} from "@/games/wizard/wizard.selectors.ts"
import type { UUID } from "@/games/wizard/wizard.types.ts"
import { useWizardSelector } from "@/games/wizard/wizard-store.ts"

import { DealerChip } from "./dealer-chip.tsx"

interface PlayerCardProps {
  playerId: UUID
}

export const PlayerCard: FC<PlayerCardProps> = ({ playerId }) => {
  const player = useWizardSelector(selectPlayer(playerId))
  const isDealer = useWizardSelector(selectDealer) === player.id
  const phase = useWizardSelector(selectPhase)
  const standing = useWizardSelector(selectPlayerStanding(playerId))

  return (
    <Paper>
      <Stack
        sx={{
          gap: 1,
        }}
      >
        <Stack
          direction="row"
          sx={{
            justifyContent: "space-between",
            padding: 1,
            paddingBottom: 0,
          }}
        >
          <Stack
            direction="row"
            sx={{
              gap: 2,
            }}
          >
            <Placement standing={standing} />

            <Box>
              <Stack
                direction="row"
                sx={{
                  gap: 1,
                }}
              >
                <Typography variant="body2" color="textSecondary">
                  Player
                </Typography>

                {isDealer && <DealerChip />}
              </Stack>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: "bold",
                }}
              >
                {player.name}
              </Typography>
            </Box>
          </Stack>

          <ScoreCounter playerId={playerId} />
        </Stack>

        <Divider />

        <Stack
          direction="row"
          sx={{
            justifyContent: "space-around",
            gap: 1,
            padding: 1,
            paddingTop: 0,
          }}
        >
          {phase === "bidding"
            ? (
                <Paper component={Box} sx={{ flexGrow: 1 }} variant="outlined">
                  <BidCounter playerId={playerId} />
                </Paper>
              )
            : (
                // 64px matches the height of the tricks counter beside it
                <Paper
                  component={Stack}
                  sx={{ width: 64, height: 64, justifyContent: "center" }}
                  variant="outlined"
                >
                  <Counter label="Bid" value={player.bid} readonly />
                </Paper>
              )}
          {phase === "play" && (
            <Paper component={Box} sx={{ flexGrow: 1 }} variant="outlined">
              <TricksCounter playerId={playerId} />
            </Paper>
          )}
        </Stack>
      </Stack>
    </Paper>
  )
}
