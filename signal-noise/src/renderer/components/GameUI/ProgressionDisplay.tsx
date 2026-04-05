import React from 'react';
import { useGameState } from '../../hooks/useGameState';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store/store';

export const ProgressionDisplay: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const { checkPhase1Completion } = useGameState();
  const evidenceCount = useSelector((state: RootState) => Object.keys(state.evidence.items).length);
  const doubtMeter = useSelector((state: RootState) => state.game.doubtMeter);

  const completion = checkPhase1Completion();
  const { requirements, stats } = completion;

  return (
    <div style={{
      padding: 12,
      background: '#c0c0c0',
      border: '2px solid #dfdfdf',
      borderRight: '2px solid #808080',
      borderBottom: '2px solid #808080',
      fontSize: 10,
    }}>
      <div style={{ fontWeight: 'bold', marginBottom: 8, fontSize: 11 }}>
        🔍 Investigation Progress
      </div>

      {/* Evidence Count */}
      <div style={{ marginBottom: 6 }}>
        <div style={{ marginBottom: 2 }}>
          Key Evidence: {stats.keyEvidenceCount}/5 ✓
        </div>
        <div style={{
          width: '100%',
          height: 12,
          background: '#e0e0e0',
          border: '1px solid #808080',
          overflow: 'hidden',
          borderRadius: 2,
        }}>
          <div
            style={{
              width: `${(stats.keyEvidenceCount / 5) * 100}%`,
              height: '100%',
              background: requirements.minKeyEvidence ? '#00aa00' : '#ffaa00',
              transition: 'all 0.3s ease',
            }}
          />
        </div>
      </div>

      {/* Cross References */}
      <div style={{ marginBottom: 6 }}>
        <div style={{ marginBottom: 2 }}>
          Cross-Refs: {stats.crossRefCount}/3 ✓
        </div>
        <div style={{
          width: '100%',
          height: 12,
          background: '#e0e0e0',
          border: '1px solid #808080',
          overflow: 'hidden',
          borderRadius: 2,
        }}>
          <div
            style={{
              width: `${(stats.crossRefCount / 3) * 100}%`,
              height: '100%',
              background: requirements.minCrossRefs ? '#00aa00' : '#ffaa00',
              transition: 'all 0.3s ease',
            }}
          />
        </div>
      </div>

      {/* Doubt Meter Status */}
      <div style={{ marginBottom: 8, fontSize: 9, color: '#666' }}>
        Doubt: {doubtMeter}% {doubtMeter > 75 ? '⚠️' : '✓'}
      </div>

      {/* Complete Button */}
      <button
        onClick={onComplete}
        disabled={!completion.isComplete}
        style={{
          width: '100%',
          padding: '6px 4px',
          background: completion.isComplete ? '#0a246a' : '#c0c0c0',
          color: completion.isComplete ? '#fff' : '#666',
          border: completion.isComplete ? '2px solid #0a246a' : '2px solid #dfdfdf',
          cursor: completion.isComplete ? 'pointer' : 'not-allowed',
          fontSize: 10,
          fontWeight: 'bold',
        }}
      >
        {completion.isComplete ? 'Complete Phase 1' : 'Not Ready Yet'}
      </button>
    </div>
  );
};
