import { describe, expect, it } from "vitest"

import { createTestContext, createTestPlayers } from "./create-test-context.ts"
import { rotatingRole } from "./rotating-role.ts"

const players = createTestPlayers(3)
const [alice, bob, carol] = players
const { initialState, reducer, tagPlayers } = rotatingRole({ tag: "Dealer", assignLabel: "Make Dealer" })
const context = createTestContext({ state: initialState, players })

describe("rotatingRole", () => {
  it("starts with the first player and passes along each round", () => {
    const holders = [1, 2, 3, 4].map((roundCount) =>
      Array.from({ length: roundCount }).reduce<typeof initialState>(
        (state) => reducer(state, { type: "roundStarted" }, context),
        initialState,
      ).playerId)

    expect(holders).toEqual([alice.id, bob.id, carol.id, alice.id])
  })

  it("can be given to a player, then continues from them", () => {
    const assigned = reducer({ playerId: alice.id }, { type: "assignRole", playerId: carol.id }, context)
    expect(assigned.playerId).toBe(carol.id)
    expect(reducer(assigned, { type: "roundStarted" }, context).playerId).toBe(alice.id)
  })

  it("passes to the next player when its holder is removed", () => {
    const event = { type: "playerRemoved", playerId: bob.id } as const
    expect(reducer({ playerId: bob.id }, event, context).playerId).toBe(carol.id)
    expect(reducer({ playerId: alice.id }, event, context).playerId).toBe(alice.id)
  })

  it("only tags the player with the role", () => {
    expect(tagPlayers({ ...context, state: { playerId: bob.id } })).toEqual({ [bob.id]: ["Dealer"] })
    expect(tagPlayers(context)).toEqual({})
  })
})
