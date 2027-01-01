import { Scoreboard as ScoreboardIcon } from "@mui/icons-material"
import { Box } from "@mui/material"
import type { FC } from "react"
import { useState } from "react"

interface GameCoverProps {
  /** Shows a generic cover when omitted, or when the image fails to load. */
  src?: string
}

export const GameCover: FC<GameCoverProps> = ({ src }) => {
  const [hasFailed, setHasFailed] = useState(false)

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        aspectRatio: "1",
        padding: 1,
        boxSizing: "border-box",
        color: "primary.contrastText",
        background: "linear-gradient(135deg, var(--mui-palette-primary-main), var(--mui-palette-primary-dark))",
      }}
    >
      {src && !hasFailed
        ? (
            <Box
              component="img"
              src={src}
              // The card already names the game
              alt=""
              onError={() => setHasFailed(true)}
              sx={{ width: "100%", height: "100%", objectFit: "contain" }}
            />
          )
        : <ScoreboardIcon sx={{ fontSize: 96 }} />}
    </Box>
  )
}
