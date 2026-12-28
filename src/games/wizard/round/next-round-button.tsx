import { Button } from "@mui/material"
import type { FC } from "react"

import { nextRound } from "@/games/wizard/wizard.actions.ts"
import { useWizardDispatch } from "@/games/wizard/wizard-store.ts"

export const NextRoundButton: FC = () => {
  const dispatch = useWizardDispatch()

  return (
    <Button variant="outlined" onClick={() => dispatch(nextRound())} fullWidth>
      Next Round
    </Button>
  )
}
