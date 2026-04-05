import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../../store/store';
import { linkEvidence, unlinkEvidence } from '../../store/evidenceSlice';
import {
  incrementCrossRefCount,
  decreaseDoubt,
  increaseDoubt,
} from '../../store/gameSlice';
import { EvidenceCard } from './EvidenceCard';
import { DoubtMeter } from './DoubtMeter';
import './evidence-board.css';

/* ================================================================
   REQUIREMENT CONFIG (must match GDD / useGameState.ts)
   ================================================================ */
const REQ_KEY_EVIDENCE = 5;   // need ≥ 5 key evidence tagged
const REQ_CROSS_REFS   = 3;   // need ≥ 3 cross-references made

/* ================================================================
   COMPONENT
   ================================================================ */
export const EvidenceBoardWindow: React.FC = () => {
  const evidence    = useSelector((state: RootState) => state.evidence.items);
  const links       = useSelector((state: RootState) => state.evidence.links);
  const doubtMeter  = useSelector((state: RootState) => state.game.doubtMeter);
  const crossRefCount = useSelector((state: RootState) => state.game.crossRefCount);
  const dispatch = useDispatch<AppDispatch>();

  const [dragSource, setDragSource] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<string | null>(null);
  const [selectedEv, setSelectedEv] = useState<string | null>(null);

  const evidenceArray = Object.values(evidence);
  const keyEvidenceCount = evidenceArray.filter((e) => e.isKeyEvidence).length;

  /* ── Drag & drop handlers ─────────────────────────────── */
  const handleDragStart = (id: string) => {
    setDragSource(id);
  };

  const handleDragOver = (e: React.DragEvent, id: string) => {
    e.preventDefault();
    if (dragSource && dragSource !== id) setDropTarget(id);
  };

  const handleDragLeave = () => {
    setDropTarget(null);
  };

  const handleDrop = (targetId: string) => {
    if (!dragSource || dragSource === targetId) {
      setDragSource(null);
      setDropTarget(null);
      return;
    }

    const existingLinks = links[dragSource] || [];
    const alreadyLinked = existingLinks.some((l) => l.targetEvidenceId === targetId);

    if (!alreadyLinked) {
      const src = evidence[dragSource];
      const tgt = evidence[targetId];
      const strength = calcStrength(src, tgt);
      const conflict = detectConflict(src, tgt);

      dispatch(linkEvidence({ sourceId: dragSource, targetId, strength, conflict }));
      dispatch(incrementCrossRefCount());

      // Doubt adjustment based on link quality
      if (conflict) {
        dispatch(increaseDoubt(5));
      } else if (strength >= 0.7) {
        dispatch(decreaseDoubt(5));
      }
    }
    setDragSource(null);
    setDropTarget(null);
  };

  const handleUnlink = (sourceId: string, targetId: string) => {
    dispatch(unlinkEvidence({ sourceId, targetId }));
  };

  /* ── Render ───────────────────────────────────────────── */
  return (
    <div className="evidence-board-window">

      {/* ── Header ─────────────────────────────────────── */}
      <div className="evidence-board-header">
        <h2 style={{ fontSize: 13, margin: 0 }}>Evidence Board</h2>
        <div className="evidence-stats">
          <span style={{ fontWeight: 'bold' }}>📁 {evidenceArray.length}</span>
          <span style={{ color: '#666', fontSize: 10 }}>tagged</span>
          <span style={{ marginLeft: 8, color: '#0a246a', fontWeight: 'bold' }}>🔗 {crossRefCount}</span>
          <span style={{ color: '#666', fontSize: 10 }}>linked</span>
        </div>
      </div>

      {/* ── Requirements progress ──────────────────────── */}
      <RequirementTracker
        keyEvidenceCount={keyEvidenceCount}
        crossRefCount={crossRefCount}
        doubt={doubtMeter}
      />

      {/* ── Main content ───────────────────────────────── */}
      <div className="evidence-board-container">

        {/* Left: Doubt meter */}
        <div className="doubt-section" style={{ minWidth: 140, maxWidth: 180 }}>
          <div style={{ fontWeight: 'bold', fontSize: 10, marginBottom: 4, color: '#333' }}>
            DOUBT METER
          </div>
          <DoubtMeter value={doubtMeter} />
          <div style={{ fontSize: 9, color: '#666', marginTop: 2, lineHeight: 1.4 }}>
            {doubtMeter < 40 && '🟢 Clear mind'}
            {doubtMeter >= 40 && doubtMeter < 70 && '🟡 Uncertain'}
            {doubtMeter >= 70 && doubtMeter < 85 && '🔴 Clouded judgment'}
            {doubtMeter >= 85 && '💀 Compromised'}
          </div>

          <div style={{ marginTop: 12, fontSize: 9, color: '#444', lineHeight: 1.6 }}>
            <strong>📌 How to link:</strong><br />
            Drag one evidence card<br />
            onto another to create<br />
            a cross-reference link.
          </div>

          {dragSource && (
            <div style={{
              marginTop: 8,
              padding: '4px 6px',
              background: '#fffbe0',
              border: '1px solid #c8a000',
              fontSize: 9,
              color: '#604000',
            }}>
              🖱️ Dragging:<br />
              <em>{evidence[dragSource]?.title?.substring(0, 24)}...</em><br />
              Drop on another card
            </div>
          )}
        </div>

        {/* Right: Evidence cards grid */}
        <div className="evidence-grid">
          {evidenceArray.length === 0 ? (
            <div className="no-evidence">
              <p style={{ fontSize: 12, color: '#888', textAlign: 'center', marginBottom: 6 }}>
                No evidence tagged yet.
              </p>
              <p style={{ fontSize: 10, color: '#666', textAlign: 'center' }}>
                Right-click files in <strong>Case Files</strong> window<br />
                to tag them as evidence.
              </p>
            </div>
          ) : (
            evidenceArray.map((ev) => {
              const evLinks = links[ev.id] || [];
              const isBeingDragged = dragSource === ev.id;
              const isDropTarget  = dropTarget === ev.id;

              return (
                <div
                  key={ev.id}
                  id={`evidence-card-${ev.id}`}
                  draggable
                  onDragStart={() => handleDragStart(ev.id)}
                  onDragOver={(e) => handleDragOver(e, ev.id)}
                  onDragLeave={handleDragLeave}
                  onDrop={() => handleDrop(ev.id)}
                  style={{
                    opacity: isBeingDragged ? 0.5 : 1,
                    outline: isDropTarget
                      ? '2px dashed #0a246a'
                      : isBeingDragged
                      ? '2px dashed #888'
                      : 'none',
                    cursor: 'grab',
                    borderRadius: 2,
                  }}
                  onClick={() => setSelectedEv(selectedEv === ev.id ? null : ev.id)}
                >
                  <EvidenceCard evidence={ev} />

                  {/* Links display */}
                  {evLinks.length > 0 && (
                    <div style={{
                      background: '#1a1a2a',
                      borderTop: '1px solid #444',
                      padding: '4px 6px',
                    }}>
                      {evLinks.map((link, idx) => {
                        const target = evidence[link.targetEvidenceId];
                        if (!target) return null;
                        return (
                          <div
                            key={idx}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 4,
                              fontSize: 9,
                              color: link.conflict ? '#ff6666' : '#66cc66',
                              padding: '1px 0',
                            }}
                          >
                            <span>{link.conflict ? '⚡' : '→'}</span>
                            <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {target.title.substring(0, 22)}
                            </span>
                            <span style={{
                              background: link.conflict ? '#550000' : '#003300',
                              padding: '0 3px',
                              borderRadius: 2,
                              flexShrink: 0,
                            }}>
                              {Math.round(link.strength * 100)}%
                            </span>
                            <button
                              onClick={(e) => { e.stopPropagation(); handleUnlink(ev.id, link.targetEvidenceId); }}
                              style={{
                                background: 'none',
                                border: 'none',
                                color: '#ff6666',
                                cursor: 'pointer',
                                fontSize: 9,
                                padding: '0 2px',
                                flexShrink: 0,
                              }}
                              title="Remove link"
                            >
                              ✕
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

/* ================================================================
   REQUIREMENT TRACKER
   ================================================================ */
interface ReqTrackerProps {
  keyEvidenceCount: number;
  crossRefCount: number;
  doubt: number;
}

const RequirementTracker: React.FC<ReqTrackerProps> = ({
  keyEvidenceCount, crossRefCount, doubt,
}) => {
  const r1 = keyEvidenceCount >= REQ_KEY_EVIDENCE;
  const r2 = crossRefCount   >= REQ_CROSS_REFS;
  const r3 = doubt < 80;
  const allDone = r1 && r2 && r3;

  const pill = (done: boolean, label: string) => (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 3,
      padding: '1px 6px',
      border: '1px solid',
      borderColor: done ? '#005500' : '#999',
      background: done ? '#d0ffd0' : '#f0f0f0',
      color: done ? '#005500' : '#555',
      fontSize: 10,
      borderRadius: 2,
    }}>
      {done ? '✓' : '○'} {label}
    </span>
  );

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 6,
      padding: '3px 8px',
      background: allDone ? '#e0ffe0' : '#f5f5f0',
      borderBottom: `1px solid ${allDone ? '#00aa00' : '#c0c0c0'}`,
      flexShrink: 0,
      flexWrap: 'wrap',
    }}>
      <span style={{ fontSize: 10, fontWeight: 'bold', color: '#0a0a50', flexShrink: 0 }}>
        Phase 1 Requirements:
      </span>
      {pill(r1, `Key Evidence ${keyEvidenceCount}/${REQ_KEY_EVIDENCE}`)}
      {pill(r2, `Cross-Refs ${crossRefCount}/${REQ_CROSS_REFS}`)}
      {pill(r3, `Doubt < 80% (${doubt}%)`)}
      {allDone && (
        <span style={{ color: '#005500', fontWeight: 'bold', fontSize: 10, marginLeft: 4 }}>
          ✅ Ready to submit!
        </span>
      )}
    </div>
  );
};

/* ================================================================
   HELPERS
   ================================================================ */
function calcStrength(src: any, tgt: any): number {
  let score = 0.4;
  const st = `${src.title} ${src.description}`.toLowerCase();
  const tt = `${tgt.title} ${tgt.description}`.toLowerCase();

  const kws = ['m0l0ch', 'may', 'threat', 'email', 'login', 'access', 'suspicious',
               'keylogger', '02:3', 'blank sender'];
  let matches = 0;
  kws.forEach((kw) => { if (st.includes(kw) && tt.includes(kw)) matches++; });
  score += matches * 0.12;

  if (src.type === tgt.type) score += 0.15;
  if (src.isKeyEvidence && tgt.isKeyEvidence) score += 0.1;

  return Math.min(1, score);
}

function detectConflict(src: any, tgt: any): boolean {
  if (!src.isKeyEvidence || !tgt.isKeyEvidence) return false;
  // Conflict only if CONTENT vs BEHAVIORAL (per GDD)
  return (
    (src.type === 'CONTENT' && tgt.type === 'BEHAVIORAL') ||
    (src.type === 'BEHAVIORAL' && tgt.type === 'CONTENT')
  );
}
