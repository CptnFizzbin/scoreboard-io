import { configureStore } from "@reduxjs/toolkit"
import { useDispatch, useSelector } from "react-redux"
import type { PersistedState } from "redux-persist"
import { persistReducer, persistStore } from "redux-persist"
import storage from "redux-persist/es/storage"

import { createSavedGameReducer } from "./saved-game.reducer.ts"
import type { AnyGameDefinition } from "./schema/game-definition.types.ts"

function createGameStore(definition: AnyGameDefinition) {
  const persistedReducer = persistReducer(
    {
      key: `game.${definition.id}`,
      version: definition.version,
      storage,
      migrate: discardOtherVersions,
    },
    createSavedGameReducer(definition),
  )

  const store = configureStore({
    devTools: process.env.NODE_ENV !== "production",
    reducer: persistedReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        serializableCheck: {
          ignoredActions: ["persist/PERSIST", "persist/REHYDRATE"],
        },
      }),
  })

  const persistor = persistStore(store)
  return { store, persistor }
}

export function discardOtherVersions(state: PersistedState, version: number): Promise<PersistedState> {
  return Promise.resolve(state?._persist.version === version ? state : undefined)
}

type GameStore = ReturnType<typeof createGameStore>

const stores = new Map<string, GameStore>()

export function getGameStore(definition: AnyGameDefinition): GameStore {
  const store = stores.get(definition.id) ?? createGameStore(definition)
  stores.set(definition.id, store)
  return store
}

export const useGameDispatch = useDispatch.withTypes<GameStore["store"]["dispatch"]>()
export const useGameSelector = useSelector.withTypes<ReturnType<GameStore["store"]["getState"]>>()
