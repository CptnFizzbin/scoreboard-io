import { ThemeProvider } from "@mui/material/styles"
import type { FC, PropsWithChildren } from "react"

import { darkTheme } from "./themes/index.ts"

export const Provider: FC<PropsWithChildren> = ({ children }) => {
  return <ThemeProvider theme={darkTheme}>{children}</ThemeProvider>
}
