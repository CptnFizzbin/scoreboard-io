import { useDialogProps } from "@cptn-fizzbin/dialog-ctrl"
import type { DialogCtrl } from "@cptn-fizzbin/dialog-ctrl"
import { Dialog, DialogContent, DialogTitle } from "@mui/material"
import Divider from "@mui/material/Divider"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import type { FC } from "react"

import type { Leaderboard } from "@/lib/leaderboard.ts"
import type { UUID } from "@/lib/uuid.ts"

import { Placement } from "./placement.tsx"

interface LeaderboardDialogProps {
  ctrl: DialogCtrl<void>
  leaderboard: Leaderboard
  players: { [playerId: UUID]: { name: string } }
}

export const LeaderboardDialog: FC<LeaderboardDialogProps> = ({
  ctrl,
  leaderboard,
  players,
}) => {
  const dialogProps = useDialogProps(ctrl)

  return (
    <Dialog {...dialogProps} maxWidth="sm">
      <DialogTitle>Leaderboard</DialogTitle>
      <Divider />
      <DialogContent>
        <Stack
          sx={{
            gap: 2,
          }}
        >
          {leaderboard.map(({ playerId, placement, score }) => (
            <Stack
              direction="row"
              key={playerId}
              sx={{
                gap: 2,
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Stack
                direction="row"
                sx={{
                  gap: 2,
                  alignItems: "center",
                  minWidth: "min(250px, 50vw)",
                }}
              >
                <Placement standing={placement} />
                <Typography>{players[playerId].name}</Typography>
              </Stack>

              <Typography>{score}</Typography>
            </Stack>
          ))}
        </Stack>
      </DialogContent>
    </Dialog>
  )
}
