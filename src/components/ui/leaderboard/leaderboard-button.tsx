import { useDialogCtrl } from "@cptn-fizzbin/dialog-ctrl"
import { EmojiEvents as LeaderboardIcon } from "@mui/icons-material"
import { Button } from "@mui/material"
import type { FC } from "react"

import type { Leaderboard } from "@/lib/leaderboard.ts"
import type { UUID } from "@/lib/uuid.ts"

import { LeaderboardDialog } from "./leaderboard-dialog.tsx"

interface LeaderboardButtonProps {
  leaderboard: Leaderboard
  players: { [playerId: UUID]: { name: string } }
}

export const LeaderboardButton: FC<LeaderboardButtonProps> = ({
  leaderboard,
  players,
}) => {
  const leaderboardDialog = useDialogCtrl<void>()

  return (
    <>
      <Button
        variant="outlined"
        startIcon={<LeaderboardIcon />}
        onClick={() => void leaderboardDialog.open()}
      >
        Show Leaderboard
      </Button>

      <LeaderboardDialog
        ctrl={leaderboardDialog}
        leaderboard={leaderboard}
        players={players}
      />
    </>
  )
}
