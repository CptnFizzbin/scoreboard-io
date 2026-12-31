import { Button, Paper, Stack, Typography } from "@mui/material"
import { useNavigate } from "@tanstack/react-router"
import type { FC } from "react"

import { LeaderboardButton } from "@/components/ui/leaderboard/leaderboard-button.tsx"

import { useActiveGame, useGame } from "./game-context.ts"
import { GameMenuButton } from "./game-menu-button.tsx"
import { ActiveGameProvider } from "./game-provider.tsx"
import { NavigationButtons } from "./navigation-buttons.tsx"
import { PlayerCard } from "./player-card.tsx"
import { Standings } from "./standings.tsx"

export const GameScreen: FC = () => {
  return (
    <Stack sx={{ gap: 2, padding: 2 }}>
      <ActiveGameProvider fallback={<NotEnoughPlayers />}>
        <Scorecard />
      </ActiveGameProvider>
    </Stack>
  )
}

const NotEnoughPlayers: FC = () => {
  const { definition: { id, players: { min } } } = useGame()
  const navigate = useNavigate()

  return (
    <>
      <Paper component={Stack} sx={{ padding: 2, alignItems: "center" }}>
        <Typography>
          {min === 1 ? "Add players to start" : `Add at least ${min} players to start`}
        </Typography>
      </Paper>
      <Button
        variant="contained"
        onClick={() => navigate({ to: "/games/$game/players", params: { game: id } })}
      >
        Manage Players
      </Button>
    </>
  )
}

const Scorecard: FC = () => {
  const { leaderboard, view: { phase, players } } = useActiveGame()

  return (
    <>
      <Stack direction="row" sx={{ gap: 1, justifyContent: "flex-end" }}>
        <LeaderboardButton
          leaderboard={leaderboard}
          players={Object.fromEntries(players.map((player) => [player.id, player]))}
        />
        <GameMenuButton />
      </Stack>

      <RoundHeader />

      {typeof phase === "string"
        ? <Standings showRoundPoints={phase === "results"} />
        : players.map(({ id }) => <PlayerCard key={id} playerId={id} phase={phase} />)}

      <NavigationButtons />
    </>
  )
}

const RoundHeader: FC = () => {
  const { definition, view: { round, phase, context } } = useActiveGame()

  if (phase === "finished") {
    return (
      <Paper component={Stack} sx={{ padding: 2, alignItems: "center" }}>
        <Typography variant="h5">Final Standings</Typography>
      </Paper>
    )
  }

  if (definition.rounds === 1) return null

  return (
    <Paper component={Stack} sx={{ padding: 2, alignItems: "center" }}>
      <Typography variant="h5">{`Round ${round}`}</Typography>
      <Typography variant="subtitle2">
        {phase === "results" ? "Results" : phase.summary?.(context) ?? phase.name}
      </Typography>
    </Paper>
  )
}
