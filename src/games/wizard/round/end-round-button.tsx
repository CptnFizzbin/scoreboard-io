import { useDialogCtrl, useDialogProps } from "@cptn-fizzbin/dialog-ctrl"
import { Dialog, DialogActions, DialogContent, Typography } from "@mui/material"
import Button from "@mui/material/Button"
import type { FC } from "react"

import { endRound } from "@/games/wizard/wizard.actions.ts"
import {
  selectCurrentRound,
  selectTotalTricks,
} from "@/games/wizard/wizard.selectors.ts"
import {
  useWizardDispatch,
  useWizardSelector,
} from "@/games/wizard/wizard-store.ts"

export const EndRoundButton: FC = () => {
  const dispatch = useWizardDispatch()
  const checkDialog = useDialogCtrl<void>()
  const checkDialogProps = useDialogProps(checkDialog)

  const round = useWizardSelector(selectCurrentRound)
  const totalTricks = useWizardSelector(selectTotalTricks)
  const tricksDelta = totalTricks - round

  const onClick = () => {
    if (totalTricks !== round) {
      void checkDialog.open()
    } else {
      dispatch(endRound())
    }
  }

  return (
    <>
      <Button variant="outlined" onClick={onClick} fullWidth>
        End Round
      </Button>

      <Dialog {...checkDialogProps}>
        <DialogContent>
          <Typography>
            {tricksDelta > 0
              ? (
                  <>
                    {Math.abs(tricksDelta)}
                    {" "}
                    extra tricks
                  </>
                )
              : (
                  <>
                    {Math.abs(tricksDelta)}
                    {" "}
                    missing tricks
                  </>
                )}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={checkDialogProps.onClose} fullWidth>
            Cancel
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
