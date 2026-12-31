import { createFileRoute } from "@tanstack/react-router"

import { PlayersScreen } from "@/games/screen/players-screen.tsx"

export const Route = createFileRoute("/games/$game/players")({
  component: PlayersScreen,
})
