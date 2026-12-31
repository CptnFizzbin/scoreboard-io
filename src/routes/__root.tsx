import { TanStackDevtools } from "@tanstack/react-devtools"
import type { QueryClient } from "@tanstack/react-query"
import { createRootRouteWithContext, Outlet } from "@tanstack/react-router"

import { Header } from "@/components/ui/header.tsx"
import TanStackQuery from "@/integrations/tanstack-query/index.ts"
import { Devtools as RouterDevtools } from "@/integrations/tanstack-router/devtools.tsx"

interface MyRouterContext {
  queryClient: QueryClient
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
  component: () => (
    <>
      <Header />
      <Outlet />
      <TanStackDevtools
        config={{ position: "bottom-left" }}
        plugins={[RouterDevtools, TanStackQuery.Devtools]}
      />
    </>
  ),
})
