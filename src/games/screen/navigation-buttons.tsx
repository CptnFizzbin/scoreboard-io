import { useDialogCtrl, useDialogProps } from "@cptn-fizzbin/dialog-ctrl"
import { ArrowBack as ArrowBackIcon } from "@mui/icons-material"
import { Button, Dialog, DialogActions, DialogContent, Stack, Typography } from "@mui/material"
import type { FC } from "react"
import { useState } from "react"

import { useGameDispatch } from "@/games/engine/game-store.ts"
import { isLastRound } from "@/games/engine/replay.ts"
import { startNewGame } from "@/games/engine/saved-game.actions.ts"

import { useActiveGame } from "./game-context.ts"

export const NavigationButtons: FC = () => {
  const { navigation: { canGoBack, back } } = useActiveGame()

  return (
    <Stack direction="row" sx={{ gap: 1 }}>
      {canGoBack && (
        <Button
          variant="outlined"
          onClick={back}
          aria-label="Back"
          title="Back"
          sx={{ width: 40, height: 40, minWidth: 40, padding: 0, flexShrink: 0 }}
        >
          <ArrowBackIcon />
        </Button>
      )}
      <NextButton />
    </Stack>
  )
}

const NextButton: FC = () => {
  const { definition, view, navigation: { phase, next } } = useActiveGame()
  const dispatch = useGameDispatch()
  const [message, setMessage] = useState("")
  const messageDialog = useDialogCtrl<void>()
  const messageDialogProps = useDialogProps(messageDialog)

  if (phase === "finished") {
    return (
      <Button variant="contained" onClick={() => dispatch(startNewGame())} fullWidth>
        New Game
      </Button>
    )
  }

  if (phase === "results") {
    return (
      <Button variant="outlined" onClick={next} fullWidth>
        {isLastRound(definition, view) ? "Final Standings" : "Next Round"}
      </Button>
    )
  }

  if (!phase.endLabel) return null

  const onClick = () => {
    const blockingMessage = next()
    if (blockingMessage === null) return

    setMessage(blockingMessage)
    void messageDialog.open()
  }

  return (
    <>
      <Button variant="outlined" onClick={onClick} fullWidth>
        {phase.endLabel}
      </Button>

      <Dialog {...messageDialogProps}>
        <DialogContent>
          <Typography>{message}</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={messageDialogProps.onClose} fullWidth>
            Cancel
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
