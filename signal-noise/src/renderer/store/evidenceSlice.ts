import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Evidence, Link } from '../types/Evidence';
import { v4 as uuidv4 } from 'uuid';

interface EvidenceState {
  items: Record<string, Evidence>;
  links: Record<string, Link[]>;
  selectedEvidenceId: string | null;
}

const initialState: EvidenceState = {
  items: {},
  links: {},
  selectedEvidenceId: null,
};

const evidenceSlice = createSlice({
  name: 'evidence',
  initialState,
  reducers: {
    addEvidence: (state, action: PayloadAction<Evidence>) => {
      const evidence = action.payload;
      if (!evidence.id) {
        evidence.id = uuidv4();
      }
      if (!evidence.foundAt) {
        evidence.foundAt = Date.now();
      }
      state.items[evidence.id] = evidence;
    },

    removeEvidence: (state, action: PayloadAction<string>) => {
      const evidenceId = action.payload;
      delete state.items[evidenceId];
      delete state.links[evidenceId];
      Object.values(state.links).forEach((linkList) => {
        const index = linkList.findIndex((l) => l.targetEvidenceId === evidenceId);
        if (index > -1) linkList.splice(index, 1);
      });
    },

    updateEvidence: (state, action: PayloadAction<Evidence>) => {
      const evidence = action.payload;
      state.items[evidence.id] = evidence;
    },

    linkEvidence: (
      state,
      action: PayloadAction<{ sourceId: string; targetId: string; strength: number; conflict?: boolean }>
    ) => {
      const { sourceId, targetId, strength, conflict } = action.payload;
      if (!state.links[sourceId]) {
        state.links[sourceId] = [];
      }
      state.links[sourceId].push({ targetEvidenceId: targetId, strength, conflict });
    },

    unlinkEvidence: (
      state,
      action: PayloadAction<{ sourceId: string; targetId: string }>
    ) => {
      const { sourceId, targetId } = action.payload;
      if (state.links[sourceId]) {
        state.links[sourceId] = state.links[sourceId].filter(
          (l) => l.targetEvidenceId !== targetId
        );
      }
    },

    selectEvidence: (state, action: PayloadAction<string | null>) => {
      state.selectedEvidenceId = action.payload;
    },

    clearAllEvidence: (state) => {
      state.items = {};
      state.links = {};
      state.selectedEvidenceId = null;
    },
  },
});

export const {
  addEvidence,
  removeEvidence,
  updateEvidence,
  linkEvidence,
  unlinkEvidence,
  selectEvidence,
  clearAllEvidence,
} = evidenceSlice.actions;

export default evidenceSlice.reducer;
