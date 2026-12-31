import type { GameDefinition } from "@/games/game-definition.types.ts"

export const scorecard: GameDefinition = {
  id: "scorecard",
  name: "Scorecard",
  version: 1,
  players: { min: 1 },
  rounds: [
    {
      phases: [
        {
          name: "Scoring",
          counters: [{ id: "score", label: "Score", entry: true }],
        },
      ],
    },
  ],
}
