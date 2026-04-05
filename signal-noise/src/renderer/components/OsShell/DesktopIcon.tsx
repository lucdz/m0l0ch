import React from 'react';

interface DesktopIconProps {
  id: string;
  label: string;
  icon: string;
  x: number;
  y: number;
  isSelected: boolean;
  onSelect: () => void;
  onDoubleClick: () => void;
  onContextMenu: (e: React.MouseEvent) => void;
}

export const DesktopIcon: React.FC<DesktopIconProps> = ({
  id,
  label,
  icon,
  x,
  y,
  isSelected,
  onSelect,
  onDoubleClick,
  onContextMenu,
}) => {
  return (
    <div
      id={`desktop-icon-${id}`}
      className={`desktop-icon${isSelected ? ' selected' : ''}`}
      style={{ left: x, top: y }}
      onClick={(e) => { e.stopPropagation(); onSelect(); }}
      onDoubleClick={onDoubleClick}
      onContextMenu={onContextMenu}
      role="button"
      tabIndex={0}
      aria-label={`Open ${label}`}
    >
      <div className="desktop-icon-image">{icon}</div>
      <div className="desktop-icon-label">{label}</div>
    </div>
  );
};
