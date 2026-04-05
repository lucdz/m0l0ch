import React from 'react';

export interface ContextMenuItem {
  id: string;
  label: string;
  icon?: string;
  disabled?: boolean;
  onClick?: () => void;
  subItems?: ContextMenuItem[];
}

interface ContextMenuProps {
  x: number;
  y: number;
  items: ContextMenuItem[];
  onClose: () => void;
}

export const ContextMenu: React.FC<ContextMenuProps> = ({ x, y, items, onClose }) => {
  const handleItemClick = (item: ContextMenuItem) => {
    if (item.disabled) return;
    if (item.onClick) item.onClick();
    onClose();
  };

  // Prevent menu from going off-screen
  const safeX = Math.min(x, window.innerWidth  - 200);
  const safeY = Math.min(y, window.innerHeight - items.length * 24 - 8);

  return (
    <>
      {/* Click-away overlay */}
      <div
        style={{ position: 'fixed', inset: 0, zIndex: 24999 }}
        onClick={onClose}
        onContextMenu={(e) => { e.preventDefault(); onClose(); }}
      />
      <div
        id="context-menu"
        className="context-menu"
        style={{ left: safeX, top: safeY }}
        onClick={(e) => e.stopPropagation()}
        onContextMenu={(e) => e.stopPropagation()}
      >
        {items.map((item, idx) =>
          item.label === '-' ? (
            <div key={item.id || idx} className="context-menu-sep" />
          ) : (
            <div
              key={item.id || idx}
              id={`ctx-item-${item.id}`}
              className={`context-menu-item${item.disabled ? ' disabled' : ''}`}
              onClick={() => handleItemClick(item)}
              role="menuitem"
              tabIndex={item.disabled ? -1 : 0}
            >
              {item.icon && (
                <span className="context-menu-item-icon">{item.icon}</span>
              )}
              {item.label}
              {item.subItems && item.subItems.length > 0 && (
                <span style={{ marginLeft: 'auto', paddingLeft: 8, fontSize: 9, opacity: 0.7 }}>►</span>
              )}
            </div>
          )
        )}
      </div>
    </>
  );
};
