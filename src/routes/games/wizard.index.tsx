import MoreVertIcon from "@mui/icons-material/MoreVert"
import { Stack, Typography } from "@mui/material"
import Button from "@mui/material/Button"
import IconButton from "@mui/material/IconButton"
import Paper from "@mui/material/Paper"
import { createFileRoute, useNavigate } from "@tanstack/react-router"
import type { MouseEvent } from "react"
import { useState } from "react"

import { LeaderboardButton } from "@/components/ui/leaderboard/leaderboard-button"
import { PlayerList } from "@/games/wizard/players/player-list"
import { BackToBiddingButton } from "@/games/wizard/round/back-to-bidding-button"
import { EndBiddingButton } from "@/games/wizard/round/end-bidding-button"
import { EndRoundButton } from "@/games/wizard/round/end-round-button"
import { NextRoundButton } from "@/games/wizard/round/next-round-button"
import { RoundResults } from "@/games/wizard/round/round-results"
import { WizardMenu } from "@/games/wizard/wizard-menu"
import { useWizardSelector } from "@/games/wizard/wizard-store"
import {
  selectCurrentRound,
  selectLeaderboard,
  selectPhase,
  selectPlayerIds,
  selectPlayers,
  selectTotalBids,
} from "@/games/wizard/wizard.selectors"

export const Route = createFileRoute("/games/wizard/")({
  component: RouteComponent,
})

function RouteComponent() {
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null)
  const navigate = useNavigate({ from: "/games/wizard" })
  const round = useWizardSelector(selectCurrentRound)
  const phase = useWizardSelector(selectPhase)
  const players = useWizardSelector(selectPlayers)
  const leaderboard = useWizardSelector(selectLeaderboard)
  const totalBids = useWizardSelector(selectTotalBids)
  const numPlayers = useWizardSelector(selectPlayerIds).length

  const handleMenuOpen = (event: MouseEvent<HTMLButtonElement>) => {
    setMenuAnchor(event.currentTarget)
  }

  const handleMenuClose = () => {
    setMenuAnchor(null)
  }

  return (
    <Stack
      sx={{
        gap: 2,
        padding: 2,
      }}
    >
      <Stack
        direction="row"
        sx={{
          gap: 1,
          justifyContent: "flex-end",
        }}
      >
        <LeaderboardButton leaderboard={leaderboard} players={players} />

        <IconButton size="small" onClick={handleMenuOpen}>
          <MoreVertIcon />
        </IconButton>

        <WizardMenu
          anchorEl={menuAnchor}
          open={Boolean(menuAnchor)}
          onClose={handleMenuClose}
        />
      </Stack>
      {numPlayers < 3
        ? (
            <>
              <Paper component={Stack} sx={{ padding: 2, alignItems: "center" }}>
                <Typography>Not enough players to start</Typography>
              </Paper>
              <Button
                variant="contained"
                onClick={() => navigate({ to: "players" })}
              >
                Manage Players
              </Button>
            </>
          )
        : (
            <>
              <Paper component={Stack} sx={{ padding: 2, alignItems: "center" }}>
                <Typography variant="h5">
                  Round
                  {" "}
                  {round}
                </Typography>
                <Typography variant="subtitle2">
                  {phase === "results"
                    ? "Results"
                    : `Bidding ${totalBids} for ${round}`}
                </Typography>
              </Paper>

              {phase === "bidding" && (
                <>
                  <PlayerList />
                  <EndBiddingButton />
                </>
              )}

              {phase === "play" && (
                <>
                  <PlayerList />
                  <Stack direction="row" sx={{ gap: 1 }}>
                    <BackToBiddingButton />
                    <EndRoundButton />
                  </Stack>
                </>
              )}

              {phase === "results" && (
                <>
                  <RoundResults />
                  <NextRoundButton />
                </>
              )}
            </>
          )}
    </Stack>
  )
}
