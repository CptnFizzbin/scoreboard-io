import { Box, Chip, Divider, Paper, Stack, Typography } from "@mui/material"
import type { FC } from "react"

import { AmountEntry } from "@/components/ui/counters/amount-entry.tsx"
import { Counter } from "@/components/ui/counters/counter.tsx"
import { Placement } from "@/components/ui/leaderboard/placement.tsx"
import { useGameDispatch } from "@/games/engine/game-store.ts"
import { getCounterLimits } from "@/games/engine/replay.ts"
import { changeCounter } from "@/games/engine/saved-game.actions.ts"
import type { CounterDefinition, PhaseDefinition } from "@/games/game-definition.types.ts"
import type { UUID } from "@/lib/uuid.ts"

import { useActiveGame } from "./game-context.ts"

interface PlayerCardProps {
  playerId: UUID
  phase: PhaseDefinition
}

export const PlayerCard: FC<PlayerCardProps> = ({ playerId, phase }) => {
  const { definition, leaderboard, view: { players, totals, tags, phases, context } } = useActiveGame()
  const { show = [], counters } = phase
  const shownCounters = phases
    .flatMap((roundPhase) => roundPhase.counters)
    .filter(({ id }) => show.includes(id))

  // With a single counter in the whole game, the counter already shows the score
  const isScoreCounter = !definition.score
    && definition.rounds === 1
    && phases.length === 1
    && counters.length === 1

  return (
    <Paper>
      <Stack direction="row" sx={{ gap: 2, padding: 1, alignItems: "center" }}>
        <Placement standing={leaderboard.getPlacement(playerId)} />
        <Stack direction="row" sx={{ gap: 1, flexGrow: 1, flexWrap: "wrap", alignItems: "center" }}>
          <Typography variant="h6" sx={{ fontWeight: "bold" }}>
            {players.find(({ id }) => id === playerId)?.name}
          </Typography>
          {tags[playerId]?.map((tag) => (
            <Chip key={tag} label={tag} size="small" color="info" />
          ))}
        </Stack>
        {!isScoreCounter && <Counter label="Score" value={totals[playerId] ?? 0} readonly />}
      </Stack>

      <Divider />

      <Stack direction="row" sx={{ gap: 1, padding: 1 }}>
        {shownCounters.map(({ id, label }) => (
          // 64px matches the height of the counters beside it
          <Paper
            key={id}
            component={Stack}
            sx={{ minWidth: 64, height: 64, justifyContent: "center" }}
            variant="outlined"
          >
            <Counter label={label} value={context.values[playerId][id]} readonly />
          </Paper>
        ))}
        <Stack sx={{ gap: 1, flexGrow: 1 }}>
          {counters.map((counter) => (
            <PlayerCounter key={counter.id} playerId={playerId} counter={counter} />
          ))}
        </Stack>
      </Stack>
    </Paper>
  )
}

interface PlayerCounterProps {
  playerId: UUID
  counter: CounterDefinition
}

const PlayerCounter: FC<PlayerCounterProps> = ({ playerId, counter }) => {
  const { view } = useActiveGame()
  const dispatch = useGameDispatch()
  const { id, label, steps, entry } = counter

  const onChange = (amount: number) => {
    dispatch(changeCounter({ playerId, counterId: id, amount }))
  }

  return (
    <>
      <Paper component={Box} variant="outlined">
        <Counter
          label={label}
          value={view.context.values[playerId][id]}
          steps={steps}
          {...getCounterLimits(counter, view)}
          onChange={onChange}
        />
      </Paper>
      {entry && <AmountEntry label={`${label} amount`} onChange={onChange} />}
    </>
  )
}
