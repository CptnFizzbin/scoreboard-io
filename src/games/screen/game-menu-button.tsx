import {
  Group as GroupIcon,
  MoreVert as MoreVertIcon,
  PlayArrow as PlayArrowIcon,
} from "@mui/icons-material"
import { IconButton, Menu, MenuItem } from "@mui/material"
import { useNavigate } from "@tanstack/react-router"
import type { FC } from "react"
import { useState } from "react"

import { useGameDispatch } from "@/games/engine/game-store.ts"
import { getTableActions } from "@/games/engine/replay.ts"
import { runAction, startNewGame } from "@/games/engine/saved-game.actions.ts"

import { useGame } from "./game-context.ts"

export const GameMenuButton: FC = () => {
  const [anchor, setAnchor] = useState<null | HTMLElement>(null)
  const { definition } = useGame()
  const dispatch = useGameDispatch()
  const navigate = useNavigate()

  const closeAfter = (run: () => void) => () => {
    run()
    setAnchor(null)
  }

  const onManagePlayers = () => {
    void navigate({ to: "/games/$game/players", params: { game: definition.id } })
  }

  return (
    <>
      <IconButton
        size="small"
        aria-label="Game menu"
        onClick={(event) => setAnchor(event.currentTarget)}
      >
        <MoreVertIcon />
      </IconButton>

      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}>
        {getTableActions(definition).map(({ action: { type }, label }) => (
          <MenuItem key={type} onClick={closeAfter(() => dispatch(runAction({ type })))}>
            {label}
          </MenuItem>
        ))}
        <MenuItem onClick={closeAfter(() => dispatch(startNewGame()))}>
          <PlayArrowIcon sx={{ marginRight: 1 }} />
          New Game
        </MenuItem>
        <MenuItem onClick={closeAfter(onManagePlayers)}>
          <GroupIcon sx={{ marginRight: 1 }} />
          Manage Players
        </MenuItem>
      </Menu>
    </>
  )
}
