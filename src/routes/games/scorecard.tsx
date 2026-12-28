import { createFileRoute, Outlet } from "@tanstack/react-router"

import { ScorecardStoreProvider } from "@/games/scorecard/scorecard-store-provider.tsx"

export const Route = createFileRoute("/games/scorecard")({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <ScorecardStoreProvider>
      <Outlet />
    </ScorecardStoreProvider>
  )
}
