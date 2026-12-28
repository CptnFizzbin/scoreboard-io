import { Button, Stack } from "@mui/material"
import { createFileRoute, Link } from "@tanstack/react-router"

export const Route = createFileRoute("/")({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <Stack sx={{ gap: 2, padding: 2 }}>
      <Button component={Link} to="/games/wizard" variant="contained">
        Wizard
      </Button>
      <Button component={Link} to="/games/scorecard" variant="contained">
        Scorecard
      </Button>
    </Stack>
  )
}
