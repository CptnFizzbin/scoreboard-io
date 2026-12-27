import { Button } from "@mui/material"
import type { FC } from "react"

import { useWizardDispatch } from "@/games/wizard/wizard-store"
import { nextRound } from "@/games/wizard/wizard.actions"

export const NextRoundButton: FC = () => {
  const dispatch = useWizardDispatch()

  return (
    <Button variant="outlined" onClick={() => dispatch(nextRound())} fullWidth>
      Next Round
    </Button>
  )
}
