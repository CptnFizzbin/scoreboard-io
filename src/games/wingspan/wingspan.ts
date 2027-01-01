import { firstPlayer } from "@/engine/features/first-player.ts"
import type { GameDefinition, PhaseDefinition } from "@/engine/schema/game-definition.types.ts"

const LAST_ROUND = 4

// First place in the last round on the green side of the goal board
const MAX_GOAL_POINTS = 7

const roundGoal: PhaseDefinition = {
  id: "roundGoal",
  name: "Round Goal",
  endLabel: "End Round",
  counters: [
    { id: "goal", label: "Goal Points", min: 0, max: MAX_GOAL_POINTS },
  ],
}

const finalScoring: PhaseDefinition = {
  id: "finalScoring",
  name: "Final Scoring",
  endLabel: "Finish Game",
  counters: [
    { id: "birds", label: "Birds", steps: [1, 5], min: 0, entry: true },
    { id: "bonusCards", label: "Bonus Cards", min: 0 },
    { id: "eggs", label: "Eggs", steps: [1, 5], min: 0 },
    { id: "cachedFood", label: "Cached Food", min: 0 },
    { id: "tuckedCards", label: "Tucked Cards", min: 0 },
  ],
}

export const wingspan: GameDefinition = {
  id: "wingspan",
  name: "Wingspan",
  cover: "https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/66/db/52/66db520a-9299-b161-a9ab-37010f59ac3b/Placeholder.mill/400x400Icon.ApSiOS01-75.webp",
  version: 1,
  players: { min: 1, max: 5 },
  features: [firstPlayer],
  rounds: LAST_ROUND,
  phases: (round) => round === LAST_ROUND ? [roundGoal, finalScoring] : [roundGoal],
}
