import { createFileRoute } from "@tanstack/react-router"

import { GameScreen } from "@/engine/screen/game-screen.tsx"

export const Route = createFileRoute("/games/$game/")({
  component: GameScreen,
})
