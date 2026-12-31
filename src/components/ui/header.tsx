import HomeIcon from "@mui/icons-material/Home"
import AppBar from "@mui/material/AppBar"
import IconButton from "@mui/material/IconButton"
import Toolbar from "@mui/material/Toolbar"
import Typography from "@mui/material/Typography"
import { Link, useParams } from "@tanstack/react-router"
import type { FC } from "react"

import { games } from "@/games/registry.ts"

export const Header: FC = () => {
  const { game: gameId } = useParams({ strict: false })
  const game = games.find(({ id }) => id === gameId)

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
          {game ? `Scoreboard - ${game.name}` : "Scoreboard"}
        </Typography>
      </Toolbar>
    </AppBar>
  )
}
