import type { GameDefinition, PhaseContext, PhaseDefinition } from "@/games/game-definition.types.ts"

const CARDS_IN_DECK = 60

const bidSummary = ({ round, total }: PhaseContext) =>
  `Bidding ${total("bid")} for ${round}`

const bidding: PhaseDefinition = {
  name: "Bidding",
  endLabel: "End Bidding",
  counters: [
    { id: "bid", label: "Bid", min: 0, max: ({ round }) => round },
  ],
  summary: bidSummary,
}

const play: PhaseDefinition = {
  name: "Play",
  endLabel: "End Round",
  counters: [
    { id: "tricks", label: "Tricks", min: 0, max: ({ round }) => round },
  ],
  show: ["bid"],
  summary: bidSummary,
  validate: ({ round, total }) => {
    const delta = total("tricks") - round
    if (delta === 0) return null
    return delta > 0 ? `${delta} extra tricks` : `${-delta} missing tricks`
  },
}

export const wizard: GameDefinition = {
  id: "wizard",
  name: "Wizard",
  version: 1,
  players: { min: 3, max: 6 },
  dealer: true,
  rounds: ({ playerCount }) => CARDS_IN_DECK / playerCount,
  phases: [bidding, play],
  score: ({ bid, tricks }) => {
    if (bid === tricks) return 20 + bid * 10
    return -Math.abs(bid - tricks) * 10
  },
  results: true,
}
