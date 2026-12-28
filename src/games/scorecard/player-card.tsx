import { Button, Divider, Paper, Stack, TextField, Typography } from "@mui/material"
import type { FC } from "react"
import { useState } from "react"

import { Counter } from "@/components/ui/counters/Counter"
import { Placement } from "@/components/ui/leaderboard/placement"
import {
  useScorecardDispatch,
  useScorecardSelector,
} from "@/games/scorecard/scorecard-store"
import { addPoints } from "@/games/scorecard/scorecard.actions"
import {
  selectPlayer,
  selectPlayerStanding,
} from "@/games/scorecard/scorecard.selectors"
import type { UUID } from "@/lib/uuid"

interface PlayerCardProps {
  playerId: UUID
}

export const PlayerCard: FC<PlayerCardProps> = ({ playerId }) => {
  const player = useScorecardSelector(selectPlayer(playerId))
  const standing = useScorecardSelector(selectPlayerStanding(playerId))
  const dispatch = useScorecardDispatch()
  const [amount, setAmount] = useState("")

  // The sign comes from the button pressed: phone number pads have no minus key
  const points = Number(amount)
  const isValidAmount = Number.isInteger(points) && points > 0

  const changeScore = (delta: number) => {
    dispatch(addPoints({ playerId, points: delta }))
  }

  const applyAmount = (sign: 1 | -1) => {
    changeScore(sign * points)
    setAmount("")
  }

  return (
    <Paper>
      <Stack
        direction="row"
        sx={{ gap: 2, padding: 1, alignItems: "center" }}
      >
        <Placement standing={standing} />
        <Typography variant="h6" sx={{ fontWeight: "bold" }}>
          {player.name}
        </Typography>
      </Stack>

      <Divider />

      <Stack sx={{ gap: 1, padding: 1 }}>
        <Paper variant="outlined">
          <Counter
            label="Score"
            value={player.score}
            onMinusClick={() => changeScore(-1)}
            onPlusClick={() => changeScore(1)}
          />
        </Paper>

        <Stack direction="row" sx={{ gap: 1 }}>
          <TextField
            label="Points"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            size="small"
            fullWidth
            slotProps={{ htmlInput: { inputMode: "numeric" } }}
          />
          <Button
            variant="outlined"
            sx={{ flexShrink: 0 }}
            disabled={!isValidAmount}
            onClick={() => applyAmount(-1)}
          >
            Subtract
          </Button>
          <Button
            variant="contained"
            sx={{ flexShrink: 0 }}
            disabled={!isValidAmount}
            onClick={() => applyAmount(1)}
          >
            Add
          </Button>
        </Stack>
      </Stack>
    </Paper>
  )
}
