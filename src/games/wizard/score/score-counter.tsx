import type { FC } from "react"

import { Counter } from "@/components/ui/counters/counter.tsx"
import { selectPlayer } from "@/games/wizard/wizard.selectors.ts"
import type { UUID } from "@/games/wizard/wizard.types.ts"
import { useWizardSelector } from "@/games/wizard/wizard-store.ts"

interface ScoreCounterProps {
  playerId: UUID
}

export const ScoreCounter: FC<ScoreCounterProps> = ({ playerId }) => {
  const { score } = useWizardSelector(selectPlayer(playerId))
  return <Counter label="Score" value={score} readonly />
}
