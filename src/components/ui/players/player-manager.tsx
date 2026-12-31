import {
  Add as AddIcon,
  ArrowBack as ArrowBackIcon,
  Delete as DeleteIcon,
} from "@mui/icons-material"
import { Button, IconButton, Stack, TextField } from "@mui/material"
import Box from "@mui/material/Box"
import Paper from "@mui/material/Paper"
import Typography from "@mui/material/Typography"
import type { FC, KeyboardEvent, ReactNode } from "react"
import { useState } from "react"

import type { UUID } from "@/lib/uuid.ts"

interface PlayerManagerProps {
  players: { id: UUID; name: string }[]
  /** False when the game is full. */
  canAdd: boolean
  onBack: () => void
  onAdd: (name: string) => void
  onRemove: (playerId: UUID) => void
  renderActions?: (playerId: UUID) => ReactNode
}

export const PlayerManager: FC<PlayerManagerProps> = ({
  players,
  canAdd,
  onBack,
  onAdd,
  onRemove,
  renderActions,
}) => {
  const [newPlayerName, setNewPlayerName] = useState("")

  const onAddPlayer = () => {
    if (canAdd && newPlayerName.trim()) {
      onAdd(newPlayerName)
      setNewPlayerName("")
    }
  }

  const onKeyPress = (event: KeyboardEvent) => {
    if (event.key === "Enter") {
      onAddPlayer()
    }
  }

  return (
    <Stack
      sx={{
        gap: 2,
        padding: 2,
      }}
    >
      <Stack>
        <Box>
          <Button startIcon={<ArrowBackIcon />} onClick={onBack}>
            Back
          </Button>
        </Box>
      </Stack>
      {players.length === 0
        ? (
            <Typography
              sx={{ textAlign: "center", py: 2, color: "text.secondary" }}
            >
              No players yet. Add one to get started!
            </Typography>
          )
        : (
            <Stack
              sx={{
                gap: 1,
                overflowX: "auto",
              }}
            >
              {players.map((player) => (
                <Stack
                  key={player.id}
                  component={Paper}
                  variant="outlined"
                  direction="row"
                  sx={{
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: 1,
                  }}
                >
                  <Typography>{player.name}</Typography>
                  <Stack
                    direction="row"
                    sx={{
                      alignItems: "center",
                    }}
                  >
                    {renderActions?.(player.id)}
                    <IconButton
                      size="small"
                      onClick={() => onRemove(player.id)}
                      color="error"
                      title="Remove player"
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Stack>
                </Stack>
              ))}
            </Stack>
          )}
      <Stack
        direction="row"
        sx={{
          gap: 1,
        }}
      >
        <TextField
          label="Player Name"
          value={newPlayerName}
          onChange={(e) => setNewPlayerName(e.target.value)}
          onKeyUp={onKeyPress}
          fullWidth
          size="small"
          disabled={!canAdd}
          helperText={canAdd ? undefined : "This game is full"}
          placeholder="Enter player name"
        />
        <Button
          variant="contained"
          onClick={onAddPlayer}
          disabled={!canAdd || !newPlayerName.trim()}
          startIcon={<AddIcon />}
        >
          Add
        </Button>
      </Stack>
    </Stack>
  )
}
