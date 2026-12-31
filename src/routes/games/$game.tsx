import { Typography } from "@mui/material"
import { createFileRoute, notFound, Outlet } from "@tanstack/react-router"

import { GameProvider } from "@/engine/screen/game-provider.tsx"
import { games } from "@/games/registry.ts"

export const Route = createFileRoute("/games/$game")({
  loader: ({ params }) => {
    if (!games.some(({ id }) => id === params.game)) throw notFound()
  },
  component: RouteComponent,
  notFoundComponent: GameNotFound,
})

function RouteComponent() {
  const { game: gameId } = Route.useParams()
  const definition = games.find(({ id }) => id === gameId)
  if (!definition) return null

  return (
    // The key gives each game its own store when moving between games
    <GameProvider key={gameId} definition={definition}>
      <Outlet />
    </GameProvider>
  )
}

function GameNotFound() {
  return <Typography sx={{ padding: 2, textAlign: "center" }}>Game not found</Typography>
}
