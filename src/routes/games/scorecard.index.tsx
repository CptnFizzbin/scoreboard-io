import MoreVertIcon from "@mui/icons-material/MoreVert"
import { Button, IconButton, Paper, Stack, Typography } from "@mui/material"
import { createFileRoute, useNavigate } from "@tanstack/react-router"
import type { MouseEvent } from "react"
import { useState } from "react"

import { LeaderboardButton } from "@/components/ui/leaderboard/leaderboard-button.tsx"
import { PlayerCard } from "@/games/scorecard/player-card.tsx"
import {
  selectLeaderboard,
  selectPlayers,
  selectPlayersArray,
} from "@/games/scorecard/scorecard.selectors.ts"
import { ScorecardMenu } from "@/games/scorecard/scorecard-menu.tsx"
import { useScorecardSelector } from "@/games/scorecard/scorecard-store.ts"

export const Route = createFileRoute("/games/scorecard/")({
  component: RouteComponent,
})

function RouteComponent() {
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null)
  const navigate = useNavigate({ from: "/games/scorecard" })
  const players = useScorecardSelector(selectPlayers)
  const playersArray = useScorecardSelector(selectPlayersArray)
  const leaderboard = useScorecardSelector(selectLeaderboard)

  const handleMenuOpen = (event: MouseEvent<HTMLButtonElement>) => {
    setMenuAnchor(event.currentTarget)
  }

  const handleMenuClose = () => {
    setMenuAnchor(null)
  }

  return (
    <Stack sx={{ gap: 2, padding: 2 }}>
      <Stack direction="row" sx={{ gap: 1, justifyContent: "flex-end" }}>
        <LeaderboardButton leaderboard={leaderboard} players={players} />

        <IconButton size="small" onClick={handleMenuOpen}>
          <MoreVertIcon />
        </IconButton>

        <ScorecardMenu
          anchorEl={menuAnchor}
          open={Boolean(menuAnchor)}
          onClose={handleMenuClose}
        />
      </Stack>
      {playersArray.length === 0
        ? (
            <>
              <Paper component={Stack} sx={{ padding: 2, alignItems: "center" }}>
                <Typography>Add players to start scoring</Typography>
              </Paper>
              <Button
                variant="contained"
                onClick={() => navigate({ to: "players" })}
              >
                Manage Players
              </Button>
            </>
          )
        : playersArray.map((player) => (
            <PlayerCard key={player.id} playerId={player.id} />
          ))}
    </Stack>
  )
}
