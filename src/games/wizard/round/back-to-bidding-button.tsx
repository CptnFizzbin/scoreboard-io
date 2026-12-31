import { ArrowBack as ArrowBackIcon } from "@mui/icons-material"
import { Button } from "@mui/material"
import type { FC } from "react"

import { backToBidding } from "@/games/wizard/wizard.actions.ts"
import { useWizardDispatch } from "@/games/wizard/wizard-store.ts"

export const BackToBiddingButton: FC = () => {
  const dispatch = useWizardDispatch()

  return (
    <Button
      variant="outlined"
      onClick={() => dispatch(backToBidding())}
      aria-label="Back to bidding"
      title="Back to bidding"
      sx={{ width: 40, height: 40, minWidth: 40, padding: 0, flexShrink: 0 }}
    >
      <ArrowBackIcon />
    </Button>
  )
}
