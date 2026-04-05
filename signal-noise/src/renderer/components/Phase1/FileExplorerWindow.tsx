import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { addEvidence } from '../../store/evidenceSlice';
import { incrementEvidenceCount, increaseDoubt } from '../../store/gameSlice';
import { Evidence } from '../../types/Evidence';
import { v4 as uuidv4 } from 'uuid';

interface FileItem {
  id: string;
  name: string;
  type: 'folder' | 'file' | 'text' | 'image' | 'executable';
  size?: number;
  dateModified?: string;
  children?: FileItem[];
  content?: string;
}

export const FileExplorerWindow: React.FC = () => {
  const [currentPath, setCurrentPath] = useState('C:\\');
  const [expandedFolders, setExpandedFolders] = useState<string[]>(['C:\\']);
  const [selectedFile, setSelectedFile] = useState<FileItem | null>(null);
  const [navHistory, setNavHistory] = useState<string[]>(['C:\\']);
  const [navIndex, setNavIndex] = useState(0);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; file: FileItem } | null>(null);
  const [taggingFile, setTaggingFile] = useState<FileItem | null>(null);
  const dispatch = useDispatch();

  const fileSystem: Record<string, FileItem[]> = {
    'C:\\': [
      {
        id: 'users', name: 'Users', type: 'folder',
        children: [
          {
            id: 'users-admin', name: 'Admin', type: 'folder',
            children: [
              {
                id: 'desktop', name: 'Desktop', type: 'folder',
                children: [
                  { id: 'case-file', name: 'CaseFile_M0L0CH.txt',  type: 'text',  size: 2048,   dateModified: '04/01/2024' },
                  { id: 'victim-pic', name: 'victim.jpg',           type: 'image', size: 512000, dateModified: '03/15/2024' },
                ],
              },
              {
                id: 'documents', name: 'Documents', type: 'folder',
                children: [
                  { id: 'investigation', name: 'Investigation.doc', type: 'file', size: 4096, dateModified: '03/20/2024' },
                  { id: 'notes',         name: 'Notes.txt',         type: 'text', size: 1024, dateModified: '04/02/2024' },
                ],
              },
              {
                id: 'downloads', name: 'Downloads', type: 'folder',
                children: [
                  { id: 'suspicious', name: 'suspicious_file.exe', type: 'executable', size: 256000, dateModified: '03/25/2024' },
                ],
              },
            ],
          },
        ],
      },
      { id: 'windows',       name: 'Windows',       type: 'folder', children: [] },
      { id: 'program-files', name: 'Program Files', type: 'folder', children: [] },
    ],
  };

  const getFilesInPath = (path: string): FileItem[] => {
    if (path === 'C:\\') return fileSystem['C:\\'] || [];
    const parts = path.split('\\').filter((p) => p);
    let current: FileItem[] = fileSystem['C:\\'];
    for (const part of parts) {
      const folder = current.find((f) => f.name === part);
      if (folder?.children) current = folder.children;
    }
    return current;
  };

  const toggleFolder = (path: string) =>
    setExpandedFolders((prev) =>
      prev.includes(path) ? prev.filter((f) => f !== path) : [...prev, path]
    );

  const navigateToFolder = (path: string) => {
    // Remove "forward" history if we're not at the latest point
    const newHistory = navHistory.slice(0, navIndex + 1);
    newHistory.push(path);
    setNavHistory(newHistory);
    setNavIndex(newHistory.length - 1);
    setCurrentPath(path);
    setSelectedFile(null);
  };

  const goBack = () => {
    if (navIndex > 0) {
      const newIndex = navIndex - 1;
      setNavIndex(newIndex);
      setCurrentPath(navHistory[newIndex]);
      setSelectedFile(null);
    }
  };

  const goForward = () => {
    if (navIndex < navHistory.length - 1) {
      const newIndex = navIndex + 1;
      setNavIndex(newIndex);
      setCurrentPath(navHistory[newIndex]);
      setSelectedFile(null);
    }
  };

  const goUp = () => {
    if (currentPath !== 'C:\\') {
      const parts = currentPath.split('\\').filter((p) => p);
      parts.pop();
      const parentPath = parts.length ? 'C:\\' + parts.join('\\') : 'C:\\';
      navigateToFolder(parentPath);
    }
  };

  const handleTagEvidence = (file: FileItem) => {
    if (file.type === 'folder') return;

    const evidence: Evidence = {
      id: uuidv4(),
      type: 'DIGITAL_TRACE',
      title: file.name,
      description: `File found during investigation: ${file.name} (${formatSize(file.size)})`,
      source: `${currentPath}\\${file.name}`,
      confidence: 0.6,
      tags: ['file-explorer', file.type],
      foundAt: Date.now(),
      linkedEvidenceIds: [],
      metadata: {
        size: file.size,
        dateModified: file.dateModified,
        type: file.type,
      },
    };

    dispatch(addEvidence(evidence));
    dispatch(incrementEvidenceCount());
    dispatch(increaseDoubt(3)); // Slight doubt increase for tagging weak evidence
    setContextMenu(null);
  };

  const getFileIcon = (type: string) => {
    const icons: Record<string, string> = {
      folder: '📁', text: '📄', image: '🖼️', executable: '⚙️', file: '📋',
    };
    return icons[type] ?? '📋';
  };

  const formatSize = (bytes?: number): string => {
    if (!bytes) return '–';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  };

  const currentFolders = getFilesInPath(currentPath);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#c0c0c0' }}>

      {/* ── Toolbar ───────────────────────────────────────── */}
      <div className="win98-toolbar">
        <button className="button-win btn-win-sm" title="Back" onClick={goBack} disabled={navIndex === 0} style={{ opacity: navIndex === 0 ? 0.6 : 1 }}>◀</button>
        <button className="button-win btn-win-sm" title="Forward" onClick={goForward} disabled={navIndex === navHistory.length - 1} style={{ opacity: navIndex === navHistory.length - 1 ? 0.6 : 1 }}>▶</button>
        <button className="button-win btn-win-sm" title="Up" onClick={goUp} disabled={currentPath === 'C:\\'} style={{ opacity: currentPath === 'C:\\' ? 0.6 : 1 }}>▲</button>
        <div className="win98-toolbar-sep" />
        <button className="button-win btn-win-sm" title="Cut">✂️</button>
        <button className="button-win btn-win-sm" title="Copy">📋</button>
        <button className="button-win btn-win-sm" title="Paste">📌</button>
        <div className="win98-toolbar-sep" />
        <button className="button-win btn-win-sm" title="Delete">🗑️</button>
      </div>

      {/* ── Address Bar ───────────────────────────────────── */}
      <div className="win98-addressbar">
        <span className="win98-addressbar-label">Address</span>
        <input
          id="file-explorer-address"
          className="win98-addressbar-input"
          value={currentPath}
          readOnly
        />
        <button className="button-win btn-win-sm">▶ Go</button>
      </div>

      {/* ── Main Split Pane ───────────────────────────────── */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden', gap: 2, padding: 2 }}>

        {/* Left: folder tree */}
        <div style={{ width: 180, display: 'flex', flexDirection: 'column' }}>
          <div className="win98-panel-inset" style={{ flex: 1, padding: 4 }}>
            {fileSystem['C:\\'].map((item) => (
              <FolderTreeItem
                key={item.id}
                item={item}
                level={0}
                expanded={expandedFolders}
                currentPath={currentPath}
                onToggle={toggleFolder}
                onNavigate={navigateToFolder}
              />
            ))}
          </div>
        </div>

        {/* Right: file list */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <div className="win98-panel-inset" style={{ flex: 1, overflow: 'auto' }}>
            {/* Column headers */}
            <div
              className="listview-header"
              style={{ gridTemplateColumns: '1fr 80px 100px' }}
            >
              <div className="listview-header-cell" id="lv-col-name">Name</div>
              <div className="listview-header-cell" id="lv-col-size">Size</div>
              <div className="listview-header-cell" id="lv-col-modified">Modified</div>
            </div>

            {currentFolders.map((file) => (
              <div
                key={file.id}
                id={`file-item-${file.id}`}
                className={`listview-row${selectedFile?.id === file.id ? ' selected' : ''}`}
                style={{ gridTemplateColumns: '1fr 80px 100px' }}
                onClick={() => {
                  if (file.type === 'folder') {
                    navigateToFolder(
                      currentPath === 'C:\\' ? `C:\\${file.name}` : `${currentPath}\\${file.name}`
                    );
                  } else {
                    setSelectedFile(file);
                  }
                }}
                onContextMenu={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (file.type !== 'folder') {
                    setContextMenu({ x: e.clientX, y: e.clientY, file });
                  }
                }}
              >
                <div className="listview-cell" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span>{getFileIcon(file.type)}</span>
                  <span>{file.name}</span>
                </div>
                <div className="listview-cell">{formatSize(file.size)}</div>
                <div className="listview-cell">{file.dateModified ?? '–'}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Preview pane */}
        {selectedFile && (
          <div style={{ width: 200 }}>
            <div className="win98-panel-inset" style={{ height: '100%', padding: 8 }}>
              <div style={{ fontWeight: 'bold', marginBottom: 8, fontSize: 11 }}>
                {getFileIcon(selectedFile.type)} {selectedFile.name}
              </div>
              <div style={{ fontSize: 10, lineHeight: 1.8 }}>
                <div><strong>Type:</strong> {selectedFile.type}</div>
                <div><strong>Size:</strong> {formatSize(selectedFile.size)}</div>
                <div><strong>Modified:</strong> {selectedFile.dateModified ?? '–'}</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── Status Bar ────────────────────────────────────── */}
      <div className="win98-statusbar">
        <div className="win98-statusbar-field">
          {currentFolders.length} object(s)
        </div>
        <div className="win98-statusbar-field" style={{ maxWidth: 80 }}>
          Ready
        </div>
      </div>

      {/* ── Context Menu ──────────────────────────────────── */}
      {contextMenu && (
        <>
          <div
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 9999,
            }}
            onClick={() => setContextMenu(null)}
          />
          <div
            style={{
              position: 'fixed',
              left: contextMenu.x,
              top: contextMenu.y,
              zIndex: 10000,
              background: '#c0c0c0',
              border: '2px solid #dfdfdf',
              borderRight: '2px solid #808080',
              borderBottom: '2px solid #808080',
              padding: '2px',
              minWidth: 150,
              fontSize: 11,
            }}
          >
            <div
              onClick={() => handleTagEvidence(contextMenu.file)}
              style={{
                padding: '4px 8px',
                cursor: 'pointer',
                userSelect: 'none',
                ':hover': { background: '#0a246a', color: '#fff' },
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#0a246a';
                e.currentTarget.style.color = '#fff';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.color = '#000';
              }}
            >
              📌 Tag as Evidence
            </div>
          </div>
        </>
      )}
    </div>
  );
};

/* ── Folder tree item ──────────────────────────────────── */
interface FolderTreeItemProps {
  item: FileItem;
  level: number;
  expanded: string[];
  currentPath: string;
  onToggle: (path: string) => void;
  onNavigate: (path: string) => void;
}

const FolderTreeItem: React.FC<FolderTreeItemProps> = ({
  item, level, expanded, currentPath, onToggle, onNavigate,
}) => {
  if (item.type !== 'folder') return null;

  const path = level === 0 ? `C:\\${item.name}` : `${currentPath}\\${item.name}`;
  const isExpanded = expanded.includes(path);
  const hasChildren = (item.children?.filter((c) => c.type === 'folder').length ?? 0) > 0;
  const isActive = currentPath === path;

  return (
    <div>
      <div
        id={`tree-${item.id}`}
        className={`file-tree-row${isActive ? ' selected' : ''}`}
        style={{ paddingLeft: level * 14 + 4 }}
      >
        {hasChildren ? (
          <span
            className="file-tree-expand"
            onClick={(e) => { e.stopPropagation(); onToggle(path); }}
          >
            {isExpanded ? '−' : '+'}
          </span>
        ) : (
          <span style={{ width: 14, display: 'inline-block' }} />
        )}
        <span
          style={{ marginLeft: 4, cursor: 'pointer', fontSize: 11 }}
          onClick={() => onNavigate(path)}
        >
          {isExpanded ? '📂' : '📁'} {item.name}
        </span>
      </div>
      {isExpanded && item.children?.filter((c) => c.type === 'folder').map((child) => (
        <FolderTreeItem
          key={child.id}
          item={child}
          level={level + 1}
          expanded={expanded}
          currentPath={path}
          onToggle={onToggle}
          onNavigate={onNavigate}
        />
      ))}
    </div>
  );
};
