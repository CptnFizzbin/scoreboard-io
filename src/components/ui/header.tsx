import HomeIcon from "@mui/icons-material/Home"
import AppBar from "@mui/material/AppBar"
import IconButton from "@mui/material/IconButton"
import Toolbar from "@mui/material/Toolbar"
import Typography from "@mui/material/Typography"
import { Link, useLocation } from "@tanstack/react-router"
import type { FC } from "react"

const gameTitles = {
  "/games/wizard": "Wizard",
  "/games/scorecard": "Scorecard",
}

export const Header: FC = () => {
  const pathname = useLocation({ select: (location) => location.pathname })
  const game = Object.entries(gameTitles)
    .find(([path]) => pathname.startsWith(path))?.[1]

  return (
    <AppBar position="static">
      <Toolbar variant="dense">
        <IconButton
          component={Link}
          to="/"
          edge="start"
          color="inherit"
          aria-label="home"
          sx={{ marginRight: 1 }}
        >
          <HomeIcon />
        </IconButton>
        <Typography
          variant="h6"
          component="div"
          sx={{
            color: "inherit",
          }}
        >
          {game ? `Scoreboard - ${game}` : "Scoreboard"}
        </Typography>
      </Toolbar>
    </AppBar>
  )
}
