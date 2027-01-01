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
    <Box sx={{ aspectRatio: "1", padding: 1, boxSizing: "border-box" }}>
      {src && !hasFailed
        ? (
            <Box
              component="img"
              src={src}
              // The card already names the game
              alt=""
              onError={() => setHasFailed(true)}
              sx={{ display: "block", width: "100%", height: "100%", objectFit: "contain" }}
            />
          )
        : (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                height: "100%",
                // Matches the rounded corners of the other covers
                borderRadius: "22%",
                color: "primary.contrastText",
                background: "linear-gradient(135deg, var(--mui-palette-primary-main), var(--mui-palette-primary-dark))",
              }}
            >
              <ScoreboardIcon sx={{ fontSize: 96 }} />
            </Box>
          )}
    </Box>
  )
}
