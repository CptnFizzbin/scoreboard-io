import type { FC } from "react"

import { Counter } from "@/components/ui/counters/counter.tsx"
import { setTricks } from "@/games/wizard/wizard.actions.ts"
import { selectPlayer } from "@/games/wizard/wizard.selectors.ts"
import type { UUID } from "@/games/wizard/wizard.types.ts"
import {
  useWizardDispatch,
  useWizardSelector,
} from "@/games/wizard/wizard-store.ts"

interface TricksCounterProps {
  playerId: UUID
}

export const TricksCounter: FC<TricksCounterProps> = ({ playerId }) => {
  const { tricks } = useWizardSelector(selectPlayer(playerId))
  const dispatch = useWizardDispatch()

  return (
    <Counter
      label="Tricks"
      value={tricks}
      onPlusClick={() => dispatch(setTricks({ playerId, tricks: tricks + 1 }))}
      onMinusClick={() => dispatch(setTricks({ playerId, tricks: tricks - 1 }))}
    />
  )
}
