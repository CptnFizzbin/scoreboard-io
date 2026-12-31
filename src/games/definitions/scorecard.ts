import type { GameDefinition } from "@/engine/schema/game-definition.types.ts"

export const scorecard: GameDefinition = {
  id: "scorecard",
  name: "Scorecard",
  version: 1,
  players: { min: 1 },
  rounds: 1,
  phases: [
    {
      id: "scoring",
      name: "Scoring",
      counters: [{ id: "score", label: "Score", entry: true }],
    },
  ],
}
