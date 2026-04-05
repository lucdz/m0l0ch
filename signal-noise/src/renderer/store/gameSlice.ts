import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { GameState, Phase, EndingType } from '../types/GameState';

const initialState: GameState = {
  currentPhase: 'P1',
  doubtMeter: 50,
  evidenceCount: 0,
  crossRefCount: 0,
  isEndingTriggered: false,
  completedRequirements: [],
  narrative: 'Phiên bản V2.0 — Suspect Pool & Side Cases Edition',
};

const gameSlice = createSlice({
  name: 'game',
  initialState,
  reducers: {
    setDoubtMeter: (state, action: PayloadAction<number>) => {
      state.doubtMeter = Math.max(0, Math.min(100, action.payload));
    },

    increaseDoubt: (state, action: PayloadAction<number>) => {
      state.doubtMeter = Math.max(0, Math.min(100, state.doubtMeter + (action.payload || 5)));
    },

    decreaseDoubt: (state, action: PayloadAction<number>) => {
      state.doubtMeter = Math.max(0, Math.min(100, state.doubtMeter - (action.payload || 5)));
    },

    setEvidenceCount: (state, action: PayloadAction<number>) => {
      state.evidenceCount = action.payload;
    },

    setCrossRefCount: (state, action: PayloadAction<number>) => {
      state.crossRefCount = action.payload;
    },

    incrementEvidenceCount: (state) => {
      state.evidenceCount += 1;
    },

    incrementCrossRefCount: (state) => {
      state.crossRefCount += 1;
    },

    setPhase: (state, action: PayloadAction<Phase>) => {
      state.currentPhase = action.payload;
    },

    completeRequirement: (state, action: PayloadAction<string>) => {
      if (!state.completedRequirements.includes(action.payload)) {
        state.completedRequirements.push(action.payload);
      }
    },

    triggerEnding: (state, action: PayloadAction<{ endingType: EndingType; narrative: string }>) => {
      state.isEndingTriggered = true;
      state.endingType = action.payload.endingType;
      state.narrative = action.payload.narrative;
    },

    resetGame: (state) => {
      state.currentPhase = 'P1';
      state.doubtMeter = 50;
      state.evidenceCount = 0;
      state.crossRefCount = 0;
      state.isEndingTriggered = false;
      state.completedRequirements = [];
      state.narrative = '';
      state.endingType = undefined;
    },
  },
});

export const {
  setDoubtMeter,
  increaseDoubt,
  decreaseDoubt,
  setEvidenceCount,
  setCrossRefCount,
  incrementEvidenceCount,
  incrementCrossRefCount,
  setPhase,
  completeRequirement,
  triggerEnding,
  resetGame,
} = gameSlice.actions;

export default gameSlice.reducer;
