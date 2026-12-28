import { EmojiEvents as LeaderboardIcon } from "@mui/icons-material"
import { Button } from "@mui/material"
import type { FC } from "react"
import { useState } from "react"

import { LeaderboardDialog } from "@/components/ui/leaderboard/leaderboard-dialog"
import type { Leaderboard } from "@/lib/leaderboard"
import type { UUID } from "@/lib/uuid"

interface LeaderboardButtonProps {
  leaderboard: Leaderboard
  players: { [playerId: UUID]: { name: string } }
}

export const LeaderboardButton: FC<LeaderboardButtonProps> = ({
  leaderboard,
  players,
}) => {
  const [leaderboardOpen, setLeaderboardOpen] = useState(false)

  return (
    <>
      <Button
        variant="outlined"
        startIcon={<LeaderboardIcon />}
        onClick={() => setLeaderboardOpen(true)}
      >
        Show Leaderboard
      </Button>

      <LeaderboardDialog
        open={leaderboardOpen}
        onClose={() => setLeaderboardOpen(false)}
        leaderboard={leaderboard}
        players={players}
      />
    </>
  )
}
