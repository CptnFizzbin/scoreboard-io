import { Button, Stack, TextField } from "@mui/material"
import type { FC } from "react"
import { useState } from "react"

interface AmountEntryProps {
  label: string
  onChange: (amount: number) => void
}

export const AmountEntry: FC<AmountEntryProps> = ({ label, onChange }) => {
  const [text, setText] = useState("")

  // The sign comes from the button pressed: phone number pads have no minus key
  const amount = Number(text)
  const isValid = Number.isInteger(amount) && amount > 0

  const apply = (sign: 1 | -1) => {
    onChange(sign * amount)
    setText("")
  }

  return (
    <Stack direction="row" sx={{ gap: 1 }}>
      <TextField
        label={label}
        value={text}
        onChange={(e) => setText(e.target.value)}
        size="small"
        fullWidth
        slotProps={{ htmlInput: { inputMode: "numeric" } }}
      />
      <Button
        variant="outlined"
        sx={{ flexShrink: 0 }}
        disabled={!isValid}
        onClick={() => apply(-1)}
      >
        Subtract
      </Button>
      <Button
        variant="contained"
        sx={{ flexShrink: 0 }}
        disabled={!isValid}
        onClick={() => apply(1)}
      >
        Add
      </Button>
    </Stack>
  )
}
