import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../../store/store';
import { StartMenu } from './StartMenu';

interface TaskbarProps {
  openWindow: (componentType: 'case-files' | 'evidence-board' | 'system' | 'email' | 'file-explorer' | 'system-logs', title: string, icon?: string) => void;
  minimizedCount: number;
  onCheckEnding?: () => void;
  openWindows?: { id: string; title: string; icon?: string; isMinimized?: boolean }[];
  onRestoreWindow?: (id: string) => void;
}

const REQ_KEY = 5;
const REQ_REF = 3;

export const Taskbar: React.FC<TaskbarProps> = ({
  openWindow,
  minimizedCount,
  onCheckEnding,
  openWindows = [],
  onRestoreWindow,
}) => {
  const [time,            setTime]            = useState('');
  const [date,            setDate]            = useState('');
  const [isStartMenuOpen, setIsStartMenuOpen] = useState(false);

  // Game state for Submit button indicator
  const keyEvidenceCount = useSelector((state: RootState) =>
    Object.values(state.evidence.items).filter((ev) => ev.isKeyEvidence).length
  );
  const crossRefCount = useSelector((state: RootState) => state.game.crossRefCount);
  const isReadyToSubmit = keyEvidenceCount >= REQ_KEY && crossRefCount >= REQ_REF;

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }));
      setDate(now.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }));
    };
    update();
    const iv = setInterval(update, 1000);
    return () => clearInterval(iv);
  }, []);

  return (
    <>
      <div className="win98-taskbar">
        {/* ── Start Button ───────────────────────────────── */}
        <button
          id="btn-start"
          className={`taskbar-start-btn${isStartMenuOpen ? ' active' : ''}`}
          onClick={() => setIsStartMenuOpen((v) => !v)}
          title="Start"
        >
          <span className="taskbar-start-icon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <rect x="0"  y="0"  width="8" height="8" fill="#f25022"/>
              <rect x="10" y="0"  width="8" height="8" fill="#7fba00"/>
              <rect x="0"  y="10" width="8" height="8" fill="#00a4ef"/>
              <rect x="10" y="10" width="8" height="8" fill="#ffb900"/>
            </svg>
          </span>
          <span style={{ fontStyle: 'italic', letterSpacing: '0.03em' }}>start</span>
        </button>

        <div className="taskbar-sep" />

        {/* ── Submit Case button ─────────────────────────── */}
        <button
          id="btn-submit-case"
          className="button-win"
          onClick={onCheckEnding}
          title={
            isReadyToSubmit
              ? 'Submit your completed case analysis'
              : `Need: ${REQ_KEY} key evidence (${keyEvidenceCount}/${REQ_KEY}) + ${REQ_REF} cross-refs (${crossRefCount}/${REQ_REF})`
          }
          style={{
            minWidth: 'auto',
            padding: '2px 10px',
            fontSize: 11,
            background: isReadyToSubmit ? '#d4edda' : undefined,
            color: isReadyToSubmit ? '#155724' : undefined,
            fontWeight: isReadyToSubmit ? 'bold' : 'normal',
            border: isReadyToSubmit ? '2px solid #28a745' : undefined,
            position: 'relative',
          }}
        >
          {isReadyToSubmit ? '✅' : '📋'} Submit Case
          {/* Mini progress indicator */}
          <span style={{
            position: 'absolute',
            top: -6,
            right: -4,
            background: isReadyToSubmit ? '#28a745' : '#dc3545',
            color: 'white',
            fontSize: 8,
            padding: '0 3px',
            borderRadius: 4,
            lineHeight: '12px',
          }}>
            {keyEvidenceCount}/{REQ_KEY}
          </span>
        </button>

        <div className="taskbar-sep" />

        {/* ── Open window buttons ────────────────────────── */}
        {openWindows.map((win) => (
          <button
            key={win.id}
            id={`taskbar-btn-${win.id}`}
            className={`taskbar-window-btn${win.isMinimized ? '' : ' active'}`}
            onClick={() => onRestoreWindow && onRestoreWindow(win.id)}
            title={win.title}
          >
            <span style={{ fontSize: 13 }}>{win.icon ?? '🪟'}</span>
            <span className="taskbar-window-label">{win.title}</span>
          </button>
        ))}

        {openWindows.length === 0 && minimizedCount > 0 && (
          <div className="taskbar-window-btn active">
            <span className="taskbar-window-label">🪟 {minimizedCount} minimized</span>
          </div>
        )}

        {/* ── Spacer ────────────────────────────────────── */}
        <div className="taskbar-spacer" />

        {/* ── System Tray ───────────────────────────────── */}
        <div className="taskbar-tray">
          <div className="tray-icon" title="Volume">🔊</div>
          <div className="tray-icon" title="Network">🌐</div>
          <div className="tray-icon" title="Security">🛡️</div>
          <div className="taskbar-clock" title={date} id="taskbar-clock">
            {time}
          </div>
        </div>
      </div>

      {/* Start Menu */}
      {isStartMenuOpen && (
        <StartMenu
          isOpen={isStartMenuOpen}
          onClose={() => setIsStartMenuOpen(false)}
          onOpenWindow={openWindow}
        />
      )}
    </>
  );
};
