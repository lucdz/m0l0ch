import { configureStore } from '@reduxjs/toolkit';
import evidenceReducer from './evidenceSlice';
import gameReducer from './gameSlice';

export const store = configureStore({
  reducer: {
    evidence: evidenceReducer,
    game: gameReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
