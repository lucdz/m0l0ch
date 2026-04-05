export type Phase = 'P1' | 'P2' | 'P3' | 'P4';
export type EndingType = 'NONE' | 'A' | 'B' | 'C';

export interface GameState {
  currentPhase: Phase;
  doubtMeter: number; // 0-100
  evidenceCount: number;
  crossRefCount: number;
  isEndingTriggered: boolean;
  endingType?: EndingType;
  completedRequirements: string[];
  narrative: string;
  savedAt?: number;
}
