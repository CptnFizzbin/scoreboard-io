import { dealer } from "@/engine/features/dealer.ts"
import type { GameDefinition, PhaseContext, PhaseDefinition } from "@/engine/schema/game-definition.types.ts"

const CARDS_IN_DECK = 60

const bidSummary = ({ round, total }: PhaseContext) =>
  `Bidding ${total("bid")} for ${round}`

const bidding: PhaseDefinition = {
  id: "bidding",
  name: "Bidding",
  endLabel: "End Bidding",
  counters: [
    { id: "bid", label: "Bid", min: 0, max: ({ round }) => round },
  ],
  summary: bidSummary,
}

const play: PhaseDefinition = {
  id: "play",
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
  cover: "https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/2c/c8/00/2cc80003-0288-85fc-0dfd-fcb497d555df/Placeholder.mill/400x400Icon.ApSiOS01-75.webp",
  version: 1,
  players: { min: 3, max: 6 },
  features: [dealer],
  rounds: ({ playerCount }) => CARDS_IN_DECK / playerCount,
  phases: [bidding, play],
  score: ({ bid, tricks }) => {
    if (bid === tricks) return 20 + bid * 10
    return -Math.abs(bid - tricks) * 10
  },
  results: true,
}
