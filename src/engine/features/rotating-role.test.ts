import { describe, expect, it } from "vitest"

import { createTestContext, createTestPlayers } from "@/engine/create-test-context.ts"
import { playerRemoved, roundStarted } from "@/engine/schema/game-events.ts"

import { dealer } from "./dealer.ts"
import { firstPlayer } from "./first-player.ts"

const players = createTestPlayers(3)
const [alice, bob, carol] = players
const context = createTestContext({ state: { playerId: null }, players })

const { reducer, tagPlayers, playerActions: [{ action: makeDealer }] } = dealer

describe("rotatingRole", () => {
  it("starts with the first player and passes along each round", () => {
    const holders: (string | null)[] = []
    let state = reducer(undefined, { type: "init" })
    for (let round = 1; round <= 4; round++) {
      state = reducer(state, roundStarted({ context }))
      holders.push(state.playerId)
    }

    expect(holders).toEqual([alice.id, bob.id, carol.id, alice.id])
  })

  it("can be given to a player, then continues from them", () => {
    const assigned = reducer({ playerId: alice.id }, makeDealer({ playerId: carol.id, context }))
    expect(assigned.playerId).toBe(carol.id)
    expect(reducer(assigned, roundStarted({ context })).playerId).toBe(alice.id)
  })

  it("passes to the next player when its holder is removed", () => {
    const removeBob = playerRemoved({ playerId: bob.id, context })
    expect(reducer({ playerId: bob.id }, removeBob).playerId).toBe(carol.id)
    expect(reducer({ playerId: alice.id }, removeBob).playerId).toBe(alice.id)
  })

  it("only changes the role being assigned", () => {
    const state = { playerId: alice.id }
    expect(firstPlayer.reducer(state, makeDealer({ playerId: carol.id, context }))).toBe(state)
  })

  it("only tags the player with the role", () => {
    expect(tagPlayers({ ...context, state: { playerId: bob.id } })).toEqual({ [bob.id]: ["Dealer"] })
    expect(tagPlayers(context)).toEqual({})
  })
})
