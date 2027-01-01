import { Search as SearchIcon } from "@mui/icons-material"
import { Box, InputAdornment, Stack, TextField, Typography } from "@mui/material"
import { createFileRoute } from "@tanstack/react-router"
import { useState } from "react"

import { GameCard } from "@/components/ui/games/game-card.tsx"
import { games } from "@/games/registry.ts"
import { searchGames } from "@/games/search-games.ts"

export const Route = createFileRoute("/")({
  component: RouteComponent,
})

function RouteComponent() {
  const [query, setQuery] = useState("")
  const foundGames = searchGames(games, query)

  return (
    <Stack sx={{ gap: 2, padding: 2 }}>
      <TextField
        type="search"
        label="Search games"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        fullWidth
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          },
        }}
      />
      {foundGames.length === 0 && (
        <Typography sx={{ textAlign: "center" }}>No games found</Typography>
      )}
      <Box
        sx={{
          display: "grid",
          gap: 2,
          gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))",
        }}
      >
        {foundGames.map((game) => <GameCard key={game.id} game={game} />)}
      </Box>
    </Stack>
  )
}
