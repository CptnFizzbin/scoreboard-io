import { Card, CardActionArea, CardContent, Typography } from "@mui/material"
import { createLink } from "@tanstack/react-router"
import type { FC } from "react"

import type { AnyGameDefinition } from "@/engine/schema/game-definition.types.ts"

import { GameCover } from "./game-cover.tsx"

const CardActionAreaLink = createLink(CardActionArea)

interface GameCardProps {
  game: AnyGameDefinition
}

export const GameCard: FC<GameCardProps> = ({ game: { id, name, cover } }) => (
  <Card>
    <CardActionAreaLink to="/games/$game" params={{ game: id }}>
      <GameCover src={cover} />
      <CardContent>
        <Typography variant="h6" component="h2" noWrap>{name}</Typography>
      </CardContent>
    </CardActionAreaLink>
  </Card>
)
