# Game definitions

A game definition describes a game's scorecard: its rounds, the phases in each round, and the counters players fill in.
One shared engine will read these definitions, so adding a game will not need its own reducer, routes or components.

**Status:** the interfaces, index and definitions exist. The engine does not, so the app still runs the custom code in
`src/games/wizard/` and `src/games/scorecard/`.

| File | Contents |
| --- | --- |
| [`src/games/game-definition.types.ts`](../src/games/game-definition.types.ts) | The interfaces, with every field and its default |
| [`src/games/index.ts`](../src/games/index.ts) | The index of games |
| [`src/games/definitions/`](../src/games/definitions) | One file per game |
| [`src/games/index.test.ts`](../src/games/index.test.ts) | Checks every game in the index |

## Structure

```txt
GameDefinition
├── rounds: RoundCount                   how many rounds are played
└── phases: RoundPhases                  the phases of each round, played in order
    └── counters: CounterDefinition[]    one of each per player
```

The smallest useful game has one phase per round:

```ts
export const golf: GameDefinition = {
  id: "golf",
  name: "Golf",
  version: 1,
  players: { min: 1, max: 4 },
  winner: "lowest",
  rounds: 18,
  phases: [
    {
      name: "Hole",
      endLabel: "Next Hole",
      counters: [{ id: "strokes", label: "Strokes", min: 1, initial: 1 }],
    },
  ],
}
```

When rounds differ, `phases` is a function of the round number:

```ts
phases: (round) => round === 1 ? [draft, play] : [play],
```

[`wizard.ts`](../src/games/definitions/wizard.ts) uses most of the format, and
[`wingspan.ts`](../src/games/definitions/wingspan.ts) has a final round that differs from the others.

## Adding a game

1. Create `src/games/definitions/<id>.ts`.
2. Add it to the list in `src/games/index.ts`.
3. Run `yarn test`.

## Behaviour

### Counters

- Every counter appears once per player.
- `steps` lists the amounts its buttons add and subtract: `[1, 5]` gives −5, −1, +1 and +5.
- A change that would pass `min` or `max` stops at the limit. This includes amounts typed into an `entry` box.
- `min` and `max` can depend on the round number and player count. If a limit changes later, values already entered
  stay as they are until someone changes them.
- Counters start each round at `initial`.

### Phases

- The `endLabel` button ends the phase. If `validate` returns a message, the phase stays open and the message is shown.
- `show` lists counters from earlier phases of the same round to display read-only.
- `summary` returns the line shown under the round number, such as Wizard's "Bidding 4 for 5". Without it, the line is
  the phase's name. The results screen shows "Results" instead.
- A phase without `endLabel` never ends, so it must be the last phase of the last round.

### Rounds

- `rounds` is a number, a function of the player count, or `"endless"`. Function results are rounded down.
- `phases` is a list used for every round, or a function that takes the round number, starting at 1, and returns that
  round's phases. The function is called again when going back, so it should return the same phases for the same round.
- With `results: true`, a results screen follows the last phase of every round, showing round points, totals and a
  button to continue. Otherwise the next round starts immediately.

### Scoring

- `score` turns one player's counter values into their points for the round. It also receives the round number, for
  games whose rounds score differently. Without it, the points are the sum of that player's counters.
- A round counts towards the totals once its last phase has ended. A phase without `endLabel` counts live.
- Scores are never stored. They are always calculated from the entered values, so correcting an old value corrects
  every total after it.
- `winner` decides whether standings rank the highest or lowest total first.

### Game state

Every function in a definition can read and write the game's own state, for anything the counters don't cover. It is one
JSON object per game, shared by all rounds and players. The functions are on the context argument, or on the second
argument of `phases`:

```ts
validate: ({ total, setState }) => {
  setState("carriedOver", 10 - total("won"))
  return null
},
summary: ({ getState }) => `Carried over: ${getState("carriedOver") ?? 0}`,
```

- `getState(key)` returns `undefined` until the key is set. Its type is any JSON value, so check it before using it as
  a specific type.
- `setState(key, value)` replaces the key's value. Setting an equal value changes nothing.
- Writes are applied after the function returns, but later `getState` calls in the same function see them.
- The engine can call any function repeatedly, for example every time the screen updates. Write values that come out the
  same each time. Adding to the previous value would count too many times.
- State is not kept per round, so going back does not undo it. For a value that differs by round, include the round
  number in the key.
- State is part of the save. Starting a new game clears it.

### Going back

- A Back button moves one step at a time and crosses into the previous round, for example
  Round 5 Bidding → Round 4 Results → Round 4 Play. It also works from the final standings.
- Nothing is erased. Values already entered for later steps are still there on return.
- Only rounds completed before the current position count towards the totals.

### Dealer

- With `dealer: true`, the dealer moves to the next player each round, in the order players were added.
- The dealer is stored per round, so going back also restores the dealer.

### Player tags

- `tagPlayers` returns labels to show beside players' names, such as "First Player" in Wingspan. It receives the round
  number and the players in the order they were added.
- Tags are only displayed. They are not stored and do not affect scores.
- Tags cannot be moved by hand. Use `dealer` when players need to choose who starts with the role.

### Players

- Players can be added or removed at any time, up to `players.max`. Below `players.min` the game asks for more
  players instead of showing the scorecard.
- An added player has no values for earlier rounds and scores 0 for them, whatever `score` would return.
- A removed player disappears from the standings and the history.
- A `rounds` function is recalculated when the player count changes. If the game is already past the new count, it
  ends after the current round.

### End of the game

The game ends when its rounds run out, and the final standings are shown.

## Engine requirements

### State

The engine stores what players enter, the current position, and the game's own state:

```ts
interface GameState {
  players: { id: UUID; name: string }[]
  /** `step` is a phase's index within the round */
  position: { round: number; step: number | "results" } | "finished"
  rounds: {
    dealer: UUID | null
    values: Record<UUID, CounterValues>
  }[]
  /** Read and written with `getState` and `setState` */
  custom: Record<string, JsonValue>
}
```

### Saved games

Each game keeps one save in the browser, with its own player list. A save is discarded when its version differs from
the definition's `version`. Saves from the current custom Wizard and Scorecard code are discarded too.

Change `version` whenever saved values may no longer fit, such as when a counter id changes or phases are reordered.

### Pages

`/games/$gameId` and `/games/$gameId/players` serve every game. The home screen builds its buttons from the index.

## Future work

- A history page with editable values for past rounds. Calculating scores from stored values already supports this.
- Ending a game on a condition, such as the first player to reach 500.
- Counters shared by the whole table or by a team.
- Other dealer rotations.
- Tiebreakers, such as the most unused food in Wingspan.
