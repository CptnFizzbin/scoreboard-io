# Game definitions

A game definition describes a game's scorecard: its rounds, the phases in each round, and the counters players fill in.
Games that need more can add shared features, or their own state and a reducer. One shared engine runs every
definition, so adding a game does not need its own store, routes or components.

| File | Contents |
| --- | --- |
| [`src/engine/schema/game-definition.types.ts`](../src/engine/schema/game-definition.types.ts) | The interfaces, with every field and its default |
| [`src/engine/schema/game-events.ts`](../src/engine/schema/game-events.ts) | The events the engine sends to reducers |
| [`src/engine/features/`](../src/engine/features) | Behaviour that games can share, such as a dealer |
| [`src/games/registry.ts`](../src/games/registry.ts) | The list of games |
| [`src/games/`](../src/games) | One folder per game |
| [`src/engine/`](../src/engine) | Runs definitions and saves games |
| [`src/engine/screen/`](../src/engine/screen) | The pages every game uses |
| [`src/games/registry.test.ts`](../src/games/registry.test.ts) | Checks every game in the registry |

## Structure

```txt
GameDefinition
├── features: GameFeature[]              shared behaviour, such as a dealer (optional)
├── reducer                              the game's own state (optional)
├── playerActions, tableActions          buttons that dispatch actions to the reducer (optional)
├── rounds: RoundCount                   how many rounds are played
└── phases: RoundPhases                  the phases of each round, played in order
    └── counters: CounterDefinition[]    one of each per player
```

The engine owns the counter values and the current round and phase. A game owns only its `state`, and only its reducer
can change that. Every other function in a definition is read-only.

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
      id: "hole",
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

[`wizard.ts`](../src/games/wizard/wizard.ts) uses most of the format, and
[`wingspan.ts`](../src/games/wingspan/wingspan.ts) has a final round that differs from the others.

## Adding a game

1. Create `src/games/<id>/<id>.ts`.
2. Add it to the list in `src/games/registry.ts`.
3. Optionally, put a square cover image in the same folder, import it, and set it as the `cover`.
4. Run `yarn test`.

## Behaviour

### Counters

- Every counter appears once per player.
- `steps` lists the amounts its buttons add and subtract: `[1, 5]` gives −5, −1, +1 and +5.
- A change that would pass `min` or `max` stops at the limit. This includes amounts typed into an `entry` box.
- `min` and `max` can depend on the round number, player count and game state. If a limit changes later, values already
  entered stay as they are until someone changes them.
- Counters start each round at `initial`.

### Phases

- The `endLabel` button ends the phase. If `validate` returns a message, the phase stays open and the message is shown.
- `show` lists counters from earlier phases of the same round to display read-only.
- `summary` returns the line shown under the round number, such as Wizard's "Bidding 4 for 5". Without it, the line is
  the phase's name. The results screen shows "Results" instead.
- A phase without `endLabel` never ends, so it must be the last phase of the last round.

### Rounds

- `rounds` is a number, a function of the player count and game state, or `"endless"`. Function results are rounded
  down.
- `phases` is a list used for every round, or a function that takes the round number, starting at 1, and returns that
  round's phases. The function is called again when going back, so it should return the same phases for the same round.
- With `results: true`, a results screen follows the last phase of every round, showing round points, totals and a
  button to continue. Otherwise the next round starts immediately.

### Scoring

- `score` turns one player's counter values into their points for the round. It also receives the round number, and the
  game's state as it was when the round ended. Without it, the points are the sum of that player's counters.
- A round counts towards the totals once its last phase has ended. A phase without `endLabel` counts live.
- Scores are never stored. They are always calculated from the entered values, so correcting an old value corrects
  every total after it.
- `winner` decides whether standings rank the highest or lowest total first.

### Game state

A game can keep its own state for anything the counters and shared features don't cover. The state belongs to a [Redux
Toolkit](https://redux-toolkit.js.org) reducer, made with `createReducer` or `createSlice`:

```ts
export const doubleRound = createAction<GameEventPayload>("example/doubleRound")

const reducer = createReducer({ multiplier: 1 }, (builder) => {
  builder.addCase(roundStarted, (state) => {
    state.multiplier = 1
  })
  builder.addCase(doubleRound, (state) => {
    state.multiplier *= 2
  })
})

export const example: GameDefinition<{ multiplier: number }> = {
  // ...
  reducer,
  tableActions: [{ action: doubleRound, label: "Double Round" }],
  score: ({ points }, { state }) => points * state.multiplier,
}
```

- The reducer's initial state is the state of a new game. State must be plain JSON data.
- Other functions, such as `max`, `summary` and `score`, can read the state from their context.
- The engine rebuilds the state by replaying events, so a reducer must always give the same result for the same input.
  It cannot use random numbers or the current time.

### Events

The engine sends these actions, exported from `game-events.ts`:

| Event | Sent when |
| --- | --- |
| `gameStarted` | A new game first has enough players |
| `roundStarted` | A round begins, before its first phase |
| `phaseStarted` | A phase begins |
| `counterChanged` | A player's counter changes |
| `phaseEnded` | A phase ends, after `validate` has passed |
| `roundEnded` | A round's last phase has ended, before the results screen |
| `playerAdded` | A player joins after the game has started |
| `playerRemoved` | A player is about to be removed after the game has started |

Every payload has a `context` with the round number, players and counter values at that moment. Counters have no values
yet in `gameStarted` and `roundStarted`, because a round's phases can depend on the state those events set.

Repeated changes to a counter in the same phase are replayed as one `counterChanged` event with the final value. A
reducer should use the value, not count the events.

### Actions

- `playerActions` are buttons for each player. They appear on the players page, like Wizard's "Make Dealer" button,
  except when pressing them would not change any state. Their payload is `PlayerEventPayload`, which adds the
  `playerId`.
- `tableActions` are buttons for the whole table. They appear in the game's menu. Their payload is `GameEventPayload`.
- The engine calls the action creator with the payload and passes the result to the reducer.
- Action types must not match another action or a standard event, so prefix them with the id of the game or
  feature.

### Navigation

Every game uses the same `GameNavigation` interface: the current round and phase, `next` and `back`.

- `next` ends the current phase and moves to the next phase, results screen, round or the final standings. If
  `validate` returns a message, `next` returns that message and nothing changes.
- A game cannot move between phases itself, but `rounds` and `phases` can depend on its state.

### Going back

- `back` moves one step at a time and crosses into the previous round, for example
  Round 5 Bidding → Round 4 Results → Round 4 Play. It also works from the final standings.
- Nothing is erased. Values and actions already entered for later steps are still there on return.
- The game's state is rebuilt for the step being shown, by replaying the events up to it.
- Only rounds completed before the current position count towards the totals.

### Player tags

`tagPlayers` returns labels to show beside players' names, such as "Dealer". Tags are only displayed and do not affect
scores.

### Features

`features` adds shared behaviour to a game:

```ts
features: [dealer],
```

| Feature | Adds |
| --- | --- |
| `dealer` | A "Dealer" tag that passes to the next player each round, and a "Make Dealer" button |
| `firstPlayer` | The same for a "First Player" tag |

- A feature can have a reducer, action buttons and `tagPlayers`, which work the same as a game's own.
- Each feature has its own state, separate from the game's and from other features'. Its functions receive that state
  in their context. A game cannot read a feature's state.
- Every reducer receives every event, including actions from other features and the game.
- Buttons and tags appear in the order the features are listed, followed by the game's own.

Both current features are made with `rotatingRole`, which can make others. The role starts with the first player added
and can be given to anyone by hand. If its holder is removed, it passes to the next player.

To add a feature, export a `GameFeature` from a new file in `src/engine/features/`.

### Players

- Players can be added or removed at any time, up to `players.max`. Below `players.min` the game asks for more
  players instead of showing the scorecard.
- An added player takes part from the start of the round they joined in, or from the next round if they join after it
  has ended. They have no values for earlier rounds and score 0 for them, whatever `score` would return.
- A removed player disappears from every round. Events sent before then are still replayed, so the game's state for
  earlier rounds does not change. After going back to one, its totals still include the removed player's values.
- A `rounds` function is recalculated when the player count changes. If the game is already past the new count, it
  ends after the current round.

### End of the game

The game ends when its rounds run out, and the final standings are shown.

## How the engine works

### State

The engine stores what players enter and the current position. Everything else is calculated:

- `startingPlayerIds`: who the game started with.
- `position`: the round, and either a phase's index, `"results"` or `"finished"`.
- `steps`: what was entered in each phase or on the screens after it: counter changes, added and removed players, and
  the game's and features' actions.

[`saved-game.types.ts`](../src/engine/saved-game.types.ts) has the exact shape.
[`replay.ts`](../src/engine/replay.ts) turns it into everything the pages show, by running the steps up to the
current position from the start. It adds the standard events and each event's `context` as it goes. Correcting an old
value therefore corrects everything after it.

### Saved games

Each game keeps one save in the browser, with its own player list. A save is discarded when its version differs from
the definition's `version`. This also discards saves from before the engine existed.

Change `version` whenever saved values may no longer fit, such as when a counter id changes or phases are reordered.

### Pages

`/games/$game` and `/games/$game/players` serve every game. The home screen shows a searchable
card for each game in the registry, with its `cover` image. A game without a `cover`, or whose image fails to
load, gets a generic cover.
Games with a single round do not show a round number.

## Future work

- A history page with editable values for past rounds. Replaying corrected events already supports this.
- Ending a game on a condition, such as the first player to reach 500.
- Counters shared by the whole table or by a team.
- Action buttons on the scorecard itself, for actions used in every round.
- Tiebreakers, such as the most unused food in Wingspan.
