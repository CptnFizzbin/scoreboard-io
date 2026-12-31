import { Button } from "@mui/material"
import type { FC } from "react"

import { endBidding } from "@/games/wizard/wizard.actions.ts"
import { useWizardDispatch } from "@/games/wizard/wizard-store.ts"

export const EndBiddingButton: FC = () => {
  const dispatch = useWizardDispatch()

  return (
    <Button variant="outlined" onClick={() => dispatch(endBidding())} fullWidth>
      End Bidding
    </Button>
  )
}
