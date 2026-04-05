import React, { useState, useEffect, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { Taskbar } from './Taskbar';
import { Window } from './Window';
import { DesktopIcon } from './DesktopIcon';
import { ContextMenu, ContextMenuItem } from './ContextMenu';
import { EndingScreen } from '../GameUI/EndingScreen';
import { ProgressionDisplay } from '../GameUI/ProgressionDisplay';
import { DoubtMeter } from '../GameUI/DoubtMeter';
import { useGameState } from '../../hooks/useGameState';
import { RootState } from '../../store/store';

interface OpenWindow {
  id: string;
  title: string;
  componentType: 'case-files' | 'evidence-board' | 'system' | 'email' | 'file-explorer' | 'system-logs';
  x: number;
  y: number;
  width: number;
  height: number;
  isMinimized: boolean;
  zIndex: number;
  icon?: string;
}

interface DesktopIconState {
  id: string;
  label: string;
  icon: string;
  x: number;
  y: number;
}

export const Desktop: React.FC = () => {
  const [windows, setWindows] = useState<OpenWindow[]>([]);
  const [nextZIndex, setNextZIndex] = useState(1000);
  const [activeWindowId, setActiveWindowId] = useState<string | null>(null);
  const [selectedIcon, setSelectedIcon] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    items: ContextMenuItem[];
  } | null>(null);

  const { checkPhase1Completion, completePhase1 } = useGameState();
  const doubtMeter = useSelector((state: RootState) => state.game.doubtMeter);

  /* ── Desktop icons ────────────────────────────────────── */
  const desktopIcons: DesktopIconState[] = [
    { id: 'case-files-icon',    label: 'Case Files',    icon: '📁', x: 18, y: 18  },
    { id: 'evidence-icon',      label: 'Evidence Board',icon: '📋', x: 18, y: 100 },
    { id: 'file-explorer-icon', label: 'File Explorer', icon: '🗂️', x: 18, y: 182 },
    { id: 'email-icon',         label: 'Email Client',  icon: '📧', x: 18, y: 264 },
    { id: 'system-logs-icon',   label: 'System Logs',   icon: '⬛', x: 18, y: 346 },
    { id: 'recycle-bin',        label: 'Recycle Bin',   icon: '🗑️', x: 18, y: 428 },
  ];

  /* ── Auto-open Case Files + Evidence on mount ─────────── */
  useEffect(() => {
    const z = nextZIndex;
    setWindows([
      {
        id: 'case-files-main',
        title: 'Case Files – M0L0CH Investigation',
        componentType: 'case-files',
        x: 60, y: 40,
        width: 700, height: 450,
        isMinimized: false,
        zIndex: z,
        icon: '📁',
      },
      {
        id: 'evidence-board-main',
        title: 'Evidence Board',
        componentType: 'evidence-board',
        x: 60, y: 510,
        width: 700, height: 280,
        isMinimized: false,
        zIndex: z + 1,
        icon: '📋',
      },
    ]);
    setActiveWindowId('evidence-board-main');
    setNextZIndex(z + 2);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ── Window management ────────────────────────────────── */
  const openWindow = useCallback(
    (
      componentType: OpenWindow['componentType'],
      title: string,
      icon?: string
    ) => {
      const newId = `window-${Date.now()}`;
      const z = nextZIndex;
      setWindows((prev) => [
        ...prev,
        {
          id: newId,
          title,
          componentType,
          x: (prev.length % 10) * 30 + 80,
          y: (prev.length % 10) * 30 + 60,
          width: 650,
          height: 420,
          isMinimized: false,
          zIndex: z,
          icon,
        },
      ]);
      setActiveWindowId(newId);
      setNextZIndex(z + 1);
    },
    [nextZIndex]
  );

  const closeWindow = useCallback((id: string) => {
    setWindows((prev) => prev.filter((w) => w.id !== id));
    setActiveWindowId((prev) => (prev === id ? null : prev));
  }, []);

  const minimizeWindow = useCallback((id: string) => {
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, isMinimized: !w.isMinimized } : w))
    );
  }, []);

  const bringToFront = useCallback(
    (id: string) => {
      const z = nextZIndex;
      setWindows((prev) =>
        prev.map((w) =>
          w.id === id ? { ...w, zIndex: z, isMinimized: false } : w
        )
      );
      setActiveWindowId(id);
      setNextZIndex(z + 1);
    },
    [nextZIndex]
  );

  const moveWindow = useCallback((id: string, x: number, y: number) => {
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, x, y } : w))
    );
  }, []);

  /* ── Icon double-click ────────────────────────────────── */
  const handleIconDoubleClick = useCallback(
    (icon: DesktopIconState) => {
      const map: Record<string, [OpenWindow['componentType'], string, string]> = {
        'case-files-icon':    ['case-files',    'Case Files',    '📁'],
        'evidence-icon':      ['evidence-board','Evidence Board','📋'],
        'file-explorer-icon': ['file-explorer', 'File Explorer', '🗂️'],
        'email-icon':         ['email',         'Outlook Express','📧'],
        'system-logs-icon':   ['system-logs',   'System Logs',   '⬛'],
      };
      const entry = map[icon.id];
      if (entry) openWindow(entry[0], entry[1], entry[2]);
    },
    [openWindow]
  );

  /* ── Context menus ────────────────────────────────────── */
  const handleDesktopContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      items: [
        { id: 'refresh',    label: 'Refresh',    icon: '🔄', onClick: () => setContextMenu(null) },
        { id: 'sep1',       label: '-' },
        { id: 'arrange',    label: 'Arrange Icons By' },
        { id: 'sep2',       label: '-' },
        { id: 'properties', label: 'Properties' },
      ],
    });
  };

  const handleIconContextMenu = (e: React.MouseEvent, icon: DesktopIconState) => {
    e.preventDefault();
    setSelectedIcon(icon.id);
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      items: [
        { id: 'open', label: 'Open', icon: '📂', onClick: () => { handleIconDoubleClick(icon); setContextMenu(null); } },
        { id: 'sep1', label: '-' },
        { id: 'props', label: 'Properties' },
      ],
    });
  };

  /* ── Taskbar window list ──────────────────────────────── */
  const taskbarWindows = windows.map((w) => ({
    id: w.id,
    title: w.title,
    icon: w.icon,
    isMinimized: w.isMinimized,
  }));

  return (
    <>
      {/* ── Desktop surface ───────────────────────────────── */}
      <div
        id="desktop"
        className="desktop"
        onContextMenu={handleDesktopContextMenu}
        onClick={() => { setSelectedIcon(null); setContextMenu(null); }}
      >
        {/* Desktop Icons */}
        {desktopIcons.map((icon) => (
          <DesktopIcon
            key={icon.id}
            id={icon.id}
            label={icon.label}
            icon={icon.icon}
            x={icon.x}
            y={icon.y}
            isSelected={selectedIcon === icon.id}
            onSelect={() => setSelectedIcon(icon.id)}
            onDoubleClick={() => handleIconDoubleClick(icon)}
            onContextMenu={(e) => handleIconContextMenu(e, icon)}
          />
        ))}

        {/* Open Windows */}
        {windows
          .filter((w) => !w.isMinimized)
          .map((win) => (
            <Window
              key={win.id}
              id={win.id}
              title={win.title}
              x={win.x}
              y={win.y}
              width={win.width}
              height={win.height}
              zIndex={win.zIndex}
              componentType={win.componentType}
              icon={win.icon}
              isActive={activeWindowId === win.id}
              onClose={() => closeWindow(win.id)}
              onMinimize={() => minimizeWindow(win.id)}
              onBringToFront={() => bringToFront(win.id)}
              onMove={(x, y) => moveWindow(win.id, x, y)}
            />
          ))}

        {/* Context Menu */}
        {contextMenu && (
          <ContextMenu
            x={contextMenu.x}
            y={contextMenu.y}
            items={contextMenu.items}
            onClose={() => setContextMenu(null)}
          />
        )}

        {/* ── Progression & Doubt Meter (Bottom-Right) ────────── */}
        <div
          style={{
            position: 'fixed',
            bottom: 40,
            right: 12,
            width: 220,
            zIndex: 100,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <ProgressionDisplay onComplete={completePhase1} />
          <DoubtMeter value={doubtMeter} />
        </div>

        {/* Ending Screen */}
        <EndingScreen />
      </div>

      {/* ── Taskbar (outside desktop div so it's always on top) ── */}
      <Taskbar
        openWindow={openWindow}
        minimizedCount={windows.filter((w) => w.isMinimized).length}
        totalWindows={windows.length}
        onCheckEnding={completePhase1}
        openWindows={taskbarWindows}
        onRestoreWindow={bringToFront}
      />
    </>
  );
};
