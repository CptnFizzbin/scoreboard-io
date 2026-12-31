import { Stack } from "@mui/material"
import { createFileRoute } from "@tanstack/react-router"

import { ButtonLink } from "@/components/ui/button-link.tsx"
import { games } from "@/games/registry.ts"

export const Route = createFileRoute("/")({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <Stack sx={{ gap: 2, padding: 2 }}>
      {games.map(({ id, name }) => (
        <ButtonLink key={id} to="/games/$game" params={{ game: id }} variant="contained">
          {name}
        </ButtonLink>
      ))}
    </Stack>
  )
}
