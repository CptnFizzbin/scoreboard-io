import type { GameDefinition, PhaseDefinition } from "@/games/game-definition.types.ts"

const LAST_ROUND = 4

// First place in the last round on the green side of the goal board
const MAX_GOAL_POINTS = 7

const roundGoal: PhaseDefinition = {
  name: "Round Goal",
  endLabel: "End Round",
  counters: [
    { id: "goal", label: "Goal Points", min: 0, max: MAX_GOAL_POINTS },
  ],
}

const finalScoring: PhaseDefinition = {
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
  version: 1,
  players: { min: 1, max: 5 },
  tagPlayers: ({ round, players }) => {
    const firstPlayer = players[(round - 1) % players.length]
    return { [firstPlayer.id]: ["First Player"] }
  },
  rounds: LAST_ROUND,
  phases: (round) => round === LAST_ROUND ? [roundGoal, finalScoring] : [roundGoal],
}
