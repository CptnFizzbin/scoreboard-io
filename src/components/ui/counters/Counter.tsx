import AddIcon from "@mui/icons-material/Add"
import RemoveIcon from "@mui/icons-material/Remove"
import Button from "@mui/material/Button"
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

  return (
    <Stack
      sx={{
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Typography variant="body2" color="textSecondary">
        {label}
      </Typography>
      <Stack
        direction="row"
        spacing={1}
        sx={{
          alignSelf: "stretch",
          alignItems: "center",
          paddingX: readonly ? 0 : 0.5,
          paddingBottom: readonly ? 0 : 0.5,
        }}
      >
        {!readonly && (
          <CounterButton label="decrease" onClick={props.onMinusClick}>
            <RemoveIcon />
          </CounterButton>
        )}
        <Typography
          variant="h5"
          sx={{
            fontWeight: "bold",
            textAlign: "center",
            flexGrow: 1,
            minWidth: "40px",
          }}
        >
          {value}
        </Typography>
        {!readonly && (
          <CounterButton label="increase" onClick={props.onPlusClick}>
            <AddIcon />
          </CounterButton>
        )}
      </Stack>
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
      variant="outlined"
      onClick={onClick}
      aria-label={label}
      sx={{ width: 40, height: 40, minWidth: 40, padding: 0, flexShrink: 0 }}
    >
      {children}
    </Button>
  )
}
