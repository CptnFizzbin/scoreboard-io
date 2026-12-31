import type { GameIndexEntry } from "./game-definition.types.ts"

export const games: GameIndexEntry[] = [
  {
    id: "wizard",
    name: "Wizard",
    load: async () => (await import("./definitions/wizard.ts")).wizard,
  },
  {
    id: "scorecard",
    name: "Scorecard",
    load: async () => (await import("./definitions/scorecard.ts")).scorecard,
  },
]
