import AddIcon from "@mui/icons-material/Add"
import RemoveIcon from "@mui/icons-material/Remove"
import Button from "@mui/material/Button"
import Divider from "@mui/material/Divider"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import type { FC, PropsWithChildren } from "react"

type CounterProps = {
  label: string
  value: number
} & (
  | {
    readonly?: false
    onPlusClick: () => void
    onMinusClick: () => void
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
      <Typography variant="body2" color="textSecondary">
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

  return (
    <Stack
      direction="row"
      sx={{
        height: 64,
        overflow: "hidden",
        borderRadius: "inherit",
      }}
    >
      <CounterButton label="decrease" onClick={props.onMinusClick}>
        <RemoveIcon />
      </CounterButton>
      <Divider orientation="vertical" flexItem />
      {display}
      <Divider orientation="vertical" flexItem />
      <CounterButton label="increase" onClick={props.onPlusClick}>
        <AddIcon />
      </CounterButton>
    </Stack>
  )
}

type CounterButtonProps = PropsWithChildren<{
  label: string
  onClick: () => void
}>

const CounterButton: FC<CounterButtonProps> = ({ label, onClick, children }) => {
  return (
    <Button
      onClick={onClick}
      aria-label={label}
      // As wide as the counter is tall, so the button is square
      sx={{ width: 64, minWidth: 64, padding: 0, borderRadius: 0 }}
    >
      {children}
    </Button>
  )
}
