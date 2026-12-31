import { describe, expect, it } from "vitest"

import { createTestContext, createTestPlayers } from "./create-test-context.ts"
import { playerRemoved, roundStarted } from "./game-events.ts"
import { assignRole, rotatingRole, rotatingRoleReducer } from "./rotating-role.ts"

const players = createTestPlayers(3)
const [alice, bob, carol] = players
const context = createTestContext({ state: { playerId: null }, players })

describe("rotatingRole", () => {
  it("starts with the first player and passes along each round", () => {
    const holders: (string | null)[] = []
    let state = rotatingRoleReducer(undefined, { type: "init" })
    for (let round = 1; round <= 4; round++) {
      state = rotatingRoleReducer(state, roundStarted({ context }))
      holders.push(state.playerId)
    }

    expect(holders).toEqual([alice.id, bob.id, carol.id, alice.id])
  })

  it("can be given to a player, then continues from them", () => {
    const assigned = rotatingRoleReducer({ playerId: alice.id }, assignRole({ playerId: carol.id, context }))
    expect(assigned.playerId).toBe(carol.id)
    expect(rotatingRoleReducer(assigned, roundStarted({ context })).playerId).toBe(alice.id)
  })

  it("passes to the next player when its holder is removed", () => {
    const removeBob = playerRemoved({ playerId: bob.id, context })
    expect(rotatingRoleReducer({ playerId: bob.id }, removeBob).playerId).toBe(carol.id)
    expect(rotatingRoleReducer({ playerId: alice.id }, removeBob).playerId).toBe(alice.id)
  })

  it("only tags the player with the role", () => {
    const { tagPlayers } = rotatingRole({ tag: "Dealer", assignLabel: "Make Dealer" })
    expect(tagPlayers({ ...context, state: { playerId: bob.id } })).toEqual({ [bob.id]: ["Dealer"] })
    expect(tagPlayers(context)).toEqual({})
  })
})
