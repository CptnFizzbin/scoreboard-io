import { createFileRoute } from "@tanstack/react-router"

import { GameScreen } from "@/games/screen/game-screen.tsx"

export const Route = createFileRoute("/games/$game/")({
  component: GameScreen,
})
