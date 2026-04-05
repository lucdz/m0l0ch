import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../../store/store';
import { resetGame } from '../../store/gameSlice';
import { clearAllEvidence } from '../../store/evidenceSlice';
import './ending-screen.css';

const ENDING_CONFIG = {
  A: {
    color:    '#1a1a3a',
    border:   '#4a4a8a',
    glow:     '#4a4a8a',
    accent:   '#8888cc',
    title:    '=== THE COLD CASE CONTINUES ===',
    subtitle: 'The investigation stalls. M0L0CH remains free.',
  },
  B: {
    color:    '#3a0000',
    border:   '#aa2222',
    glow:     '#cc0000',
    accent:   '#ff6666',
    title:    '=== THE CONSUMED ===',
    subtitle: 'You walked into the trap. An innocent life destroyed.',
  },
  C: {
    color:    '#001a00',
    border:   '#008800',
    glow:     '#00cc00',
    accent:   '#66ff66',
    title:    '=== THE ONE REAL CLUE ===',
    subtitle: 'You found the thread. The hunt continues.',
  },
};

export const EndingScreen: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const game = useSelector((state: RootState) => state.game);

  if (!game.isEndingTriggered) return null;

  const type = (game.endingType as 'A' | 'B' | 'C') ?? 'A';
  const cfg = ENDING_CONFIG[type] ?? ENDING_CONFIG.A;
  const lines = game.narrative.split('\n').filter((l) => l.trim());

  const handleRestart = () => {
    dispatch(resetGame());
    dispatch(clearAllEvidence());
  };

  return (
    <div
      id="ending-screen-overlay"
      className="ending-screen-overlay"
      style={{ backgroundColor: 'rgba(0,0,0,0.82)' }}
    >
      <div
        id="ending-screen"
        style={{
          position: 'relative',
          width: 560,
          maxWidth: '90vw',
          maxHeight: '80vh',
          display: 'flex',
          flexDirection: 'column',
          background: cfg.color,
          border: `2px solid ${cfg.border}`,
          boxShadow: `0 0 40px ${cfg.glow}44, inset 0 0 20px rgba(0,0,0,0.5)`,
          padding: '28px 32px',
          fontFamily: '"Courier New", Courier, monospace',
          overflow: 'auto',
          color: '#e0e0e0',
        }}
      >
        {/* Scanline effect */}
        <div style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'repeating-linear-gradient(transparent, transparent 2px, rgba(0,0,0,0.1) 2px, rgba(0,0,0,0.1) 4px)',
          pointerEvents: 'none',
        }} />

        {/* Ending type badge */}
        <div style={{
          fontSize: 10,
          color: cfg.accent,
          letterSpacing: 3,
          marginBottom: 16,
          opacity: 0.8,
        }}>
          PHASE 1 — ENDING {type}
        </div>

        {/* Title */}
        <div style={{
          fontSize: 18,
          fontWeight: 'bold',
          color: cfg.accent,
          marginBottom: 8,
          textShadow: `0 0 12px ${cfg.glow}`,
          letterSpacing: 1,
        }}>
          {cfg.title}
        </div>

        {/* Subtitle */}
        <div style={{
          fontSize: 11,
          color: cfg.accent,
          marginBottom: 24,
          opacity: 0.7,
          fontStyle: 'italic',
        }}>
          {cfg.subtitle}
        </div>

        {/* Narrative */}
        <div style={{
          fontSize: 12,
          lineHeight: 1.8,
          color: '#c8c8c8',
          marginBottom: 24,
          borderLeft: `2px solid ${cfg.border}`,
          paddingLeft: 12,
        }}>
          {lines.slice(1).map((line, i) => (
            <p key={i} style={{ margin: '0 0 6px' }}>{line}</p>
          ))}
        </div>

        {/* Stats panel */}
        <div style={{
          background: 'rgba(255,255,255,0.04)',
          border: `1px solid ${cfg.border}`,
          padding: '10px 14px',
          fontSize: 11,
          marginBottom: 24,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr',
          gap: 8,
          textAlign: 'center',
        }}>
          <div>
            <div style={{ color: cfg.accent, fontSize: 24, fontWeight: 'bold' }}>{game.evidenceCount}</div>
            <div style={{ color: '#888', fontSize: 10 }}>Evidence Tagged</div>
          </div>
          <div>
            <div style={{ color: cfg.accent, fontSize: 24, fontWeight: 'bold' }}>{game.crossRefCount}</div>
            <div style={{ color: '#888', fontSize: 10 }}>Cross-References</div>
          </div>
          <div>
            <div style={{
              color: game.doubtMeter > 70 ? '#ff6666' : cfg.accent,
              fontSize: 24, fontWeight: 'bold',
            }}>
              {game.doubtMeter}%
            </div>
            <div style={{ color: '#888', fontSize: 10 }}>Final Doubt</div>
          </div>
        </div>

        {/* Verdict */}
        {type === 'C' && (
          <div style={{
            textAlign: 'center',
            color: '#66ff66',
            fontSize: 11,
            marginBottom: 16,
            letterSpacing: 1,
          }}>
            ★ OPTIMAL PATH FOUND — Phase 2 Unlocked
          </div>
        )}

        {/* Action buttons */}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          {/* Continue playing (dismiss ending) — only for Ending A where incomplete */}
          {type === 'A' && game.evidenceCount < 5 && (
            <button
              id="btn-continue-playing"
              className="button-win"
              onClick={handleRestart}
              style={{
                background: '#1a3a6a',
                color: '#c0d8ff',
                border: '1px solid #4a6a9a',
                padding: '6px 16px',
                cursor: 'pointer',
              }}
            >
              ◀ Keep Investigating
            </button>
          )}

          {/* Proceed to Phase 2 */}
          <button
            id="btn-phase2"
            className="button-win"
            disabled={type !== 'C'}
            style={{
              background: type === 'C' ? '#003300' : '#222',
              color: type === 'C' ? '#66ff66' : '#555',
              border: `1px solid ${type === 'C' ? '#008800' : '#444'}`,
              padding: '6px 16px',
              cursor: type === 'C' ? 'pointer' : 'not-allowed',
            }}
            title={type !== 'C' ? 'Complete Phase 1 optimally to unlock' : 'Proceed to Phase 2'}
          >
            Phase 2 {type === 'C' ? '→' : '🔒'}
          </button>

          {/* Restart */}
          <button
            id="btn-restart"
            className="button-win"
            onClick={handleRestart}
            style={{
              background: '#3a0a0a',
              color: '#ffaaaa',
              border: '1px solid #8a2222',
              padding: '6px 16px',
              cursor: 'pointer',
            }}
          >
            ↺ Restart Phase 1
          </button>
        </div>
      </div>
    </div>
  );
};
