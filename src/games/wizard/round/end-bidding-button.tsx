import { Button } from "@mui/material"
import type { FC } from "react"

import { useWizardDispatch } from "@/games/wizard/wizard-store"
import { endBidding } from "@/games/wizard/wizard.actions"

export const EndBiddingButton: FC = () => {
  const dispatch = useWizardDispatch()

  return (
    <Button variant="outlined" onClick={() => dispatch(endBidding())} fullWidth>
      End Bidding
    </Button>
  )
}
