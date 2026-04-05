import React, { useState, useRef, useCallback } from 'react';
import { CaseFilesWindow } from '../Phase1/CaseFilesWindow';
import { EvidenceBoardWindow } from '../GameUI/EvidenceBoardWindow';
import { FileExplorerWindow } from '../Phase1/FileExplorerWindow';
import { EmailClientWindow } from '../Phase1/EmailClientWindow';
import { SystemLogsWindow } from '../Phase1/SystemLogsWindow';

interface WindowProps {
  id: string;
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
  componentType: 'case-files' | 'evidence-board' | 'system' | 'email' | 'file-explorer' | 'system-logs';
  onClose: () => void;
  onMinimize: () => void;
  onBringToFront: () => void;
  onMove: (x: number, y: number) => void;
  icon?: string;
  isActive?: boolean;
}

export const Window: React.FC<WindowProps> = ({
  id,
  title,
  x,
  y,
  width,
  height,
  zIndex,
  componentType,
  onClose,
  onMinimize,
  onBringToFront,
  onMove,
  icon = '🪟',
  isActive = true,
}) => {
  const windowRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isMaximized, setIsMaximized] = useState(false);
  const [prevSize, setPrevSize] = useState({ x, y, width, height });

  const handleTitleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if ((e.target as HTMLElement).closest('.win98-ctrl-btn')) return;
      onBringToFront();
      if (isMaximized) return;
      e.preventDefault();
      setIsDragging(true);
      setDragOffset({ x: e.clientX - x, y: e.clientY - y });
    },
    [onBringToFront, isMaximized, x, y]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!isDragging) return;
      const nx = Math.max(0, e.clientX - dragOffset.x);
      const ny = Math.max(0, e.clientY - dragOffset.y);
      onMove(nx, ny);
    },
    [isDragging, dragOffset, onMove]
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleMaximize = () => {
    if (isMaximized) {
      onMove(prevSize.x, prevSize.y);
      setIsMaximized(false);
    } else {
      setPrevSize({ x, y, width, height });
      onMove(0, 0);
      setIsMaximized(true);
    }
  };

  const renderContent = () => {
    switch (componentType) {
      case 'case-files':    return <CaseFilesWindow />;
      case 'evidence-board':return <EvidenceBoardWindow />;
      case 'file-explorer': return <FileExplorerWindow />;
      case 'email':         return <EmailClientWindow />;
      case 'system-logs':
      case 'system':        return <SystemLogsWindow />;
      default:              return (
        <div style={{ padding: 20, fontFamily: 'MS Sans Serif, Segoe UI, sans-serif', fontSize: 11, color: '#444', textAlign: 'center', marginTop: 40 }}>
          <div style={{ fontSize: 32, marginBottom: 12 }}>🪟</div>
          <div style={{ fontWeight: 'bold', marginBottom: 6 }}>{componentType}</div>
          <div style={{ color: '#888' }}>This application is not available in the current investigation scope.</div>
        </div>
      );
    }
  };

  const displayW = isMaximized ? window.innerWidth      : width;
  const displayH = isMaximized ? window.innerHeight - 30 : height;
  const displayX = isMaximized ? 0  : x;
  const displayY = isMaximized ? 0  : y;

  return (
    <div
      ref={windowRef}
      id={`window-${id}`}
      className="win98-window"
      style={{
        left: displayX,
        top:  displayY,
        width: displayW,
        height: displayH,
        zIndex,
        cursor: isDragging ? 'grabbing' : 'default',
      }}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onClick={onBringToFront}
    >
      {/* ── Title Bar ───────────────────────────────────────── */}
      <div
        className={`win98-title-bar${isActive ? '' : ' inactive'}`}
        onMouseDown={handleTitleMouseDown}
        onDoubleClick={handleMaximize}
        style={{ cursor: isDragging ? 'grabbing' : 'move' }}
      >
        {/* Window icon */}
        <div className="win98-title-icon">{icon}</div>

        {/* Title text */}
        <div className="win98-title-text">{title}</div>

        {/* Control buttons — XP order: _, □, X */}
        <div className="win98-title-buttons">
          <button
            id={`btn-minimize-${id}`}
            className="win98-ctrl-btn minimize"
            onClick={(e) => { e.stopPropagation(); onMinimize(); }}
            title="Minimize"
            aria-label="Minimize"
          >
            ▁
          </button>
          <button
            id={`btn-maximize-${id}`}
            className="win98-ctrl-btn maximize"
            onClick={(e) => { e.stopPropagation(); handleMaximize(); }}
            title={isMaximized ? 'Restore Down' : 'Maximize'}
            aria-label={isMaximized ? 'Restore' : 'Maximize'}
          >
            {isMaximized ? '❐' : '□'}
          </button>
          <button
            id={`btn-close-${id}`}
            className="win98-ctrl-btn close"
            onClick={(e) => { e.stopPropagation(); onClose(); }}
            title="Close"
            aria-label="Close"
          >
            ✕
          </button>
        </div>
      </div>

      {/* ── Window Content ──────────────────────────────────── */}
      <div className="win98-window-content">
        {renderContent()}
      </div>

      {/* ── Status Bar ──────────────────────────────────────── */}
      {!isMaximized && (
        <div className="win98-statusbar">
          <div className="win98-statusbar-field" id={`status-${id}`}>Ready</div>
          <div className="win98-resize-grip" />
        </div>
      )}
    </div>
  );
};
