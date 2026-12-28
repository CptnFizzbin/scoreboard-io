import { configureStore } from "@reduxjs/toolkit"
import { useDispatch, useSelector } from "react-redux"
import { persistReducer, persistStore } from "redux-persist"
import storage from "redux-persist/es/storage"

import { scorecardReducer } from "@/games/scorecard/scorecard.reducer"

export function createScorecardStore() {
  const persistedReducer = persistReducer(
    {
      key: "game.scorecard",
      storage,
    },
    scorecardReducer,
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

export type ScorecardStore = ReturnType<typeof createScorecardStore>["store"]
export type ScorecardState = ReturnType<ScorecardStore["getState"]>
export type ScorecardDispatch = ScorecardStore["dispatch"]

export const useScorecardDispatch = useDispatch.withTypes<ScorecardDispatch>()
export const useScorecardSelector = useSelector.withTypes<ScorecardState>()
