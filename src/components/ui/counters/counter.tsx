import AddIcon from "@mui/icons-material/Add"
import RemoveIcon from "@mui/icons-material/Remove"
import Button from "@mui/material/Button"
import Divider from "@mui/material/Divider"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import type { FC } from "react"
import { Fragment } from "react"

type CounterProps = {
  label: string
  value: number
} & (
  | {
    readonly?: false
    /** Amounts the buttons add and subtract. */
    steps?: number[]
    min?: number
    max?: number
    onChange: (amount: number) => void
  }
  | { readonly: true }
)

export const Counter: FC<CounterProps> = (props) => {
  const { label, value, readonly } = props

  const display = (
    <Stack
      sx={{
        flexGrow: readonly ? 0 : 1,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Typography variant="body2" color="textSecondary" noWrap>
        {label}
      </Typography>
      <Typography
        variant="h5"
        sx={{
          fontWeight: "bold",
          textAlign: "center",
          minWidth: "40px",
        }}
      >
        {value}
      </Typography>
    </Stack>
  )

  if (readonly) return display

  const { steps = [1], min = -Infinity, max = Infinity, onChange } = props
  const ascendingSteps = steps.toSorted((a, b) => a - b)
  // As wide as the counter is tall, so a single button is square
  const buttonWidth = steps.length === 1 ? 64 : 48

  return (
    <Stack
      direction="row"
      sx={{
        height: 64,
        overflow: "hidden",
        borderRadius: "inherit",
      }}
    >
      {ascendingSteps.toReversed().map((step) => (
        <Fragment key={step}>
          <CounterButton
            label={label}
            amount={-step}
            width={buttonWidth}
            disabled={value <= min}
            onClick={() => onChange(-step)}
          />
          <Divider orientation="vertical" flexItem />
        </Fragment>
      ))}
      {display}
      {ascendingSteps.map((step) => (
        <Fragment key={step}>
          <Divider orientation="vertical" flexItem />
          <CounterButton
            label={label}
            amount={step}
            width={buttonWidth}
            disabled={value >= max}
            onClick={() => onChange(step)}
          />
        </Fragment>
      ))}
    </Stack>
  )
}

interface CounterButtonProps {
  label: string
  amount: number
  width: number
  disabled: boolean
  onClick: () => void
}

const CounterButton: FC<CounterButtonProps> = ({ label, amount, width, disabled, onClick }) => {
  const size = Math.abs(amount)
  const Icon = amount > 0 ? AddIcon : RemoveIcon

  return (
    <Button
      onClick={onClick}
      disabled={disabled}
      aria-label={`${amount > 0 ? "Increase" : "Decrease"} ${label} by ${size}`}
      sx={{ width, minWidth: width, padding: 0, borderRadius: 0 }}
    >
      {size === 1 ? <Icon /> : `${amount > 0 ? "+" : "−"}${size}`}
    </Button>
  )
}
