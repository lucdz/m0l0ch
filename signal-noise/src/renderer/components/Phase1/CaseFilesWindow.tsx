import React, { useState, useCallback, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../../store/store';
import { addEvidence } from '../../store/evidenceSlice';
import { incrementEvidenceCount, increaseDoubt, decreaseDoubt } from '../../store/gameSlice';
import { Evidence, EvidenceType } from '../../types/Evidence';
import { PHASE1_FILES } from '../../data/index';
import './phase1.css';

/* ────────────────────────────────────────────────────────────
   File tree definition
   ──────────────────────────────────────────────────────────── */
interface FileNode {
  name: string;
  type: 'file' | 'folder';
  path: string;
  size?: string;
  modified?: string;
  children?: FileNode[];
}

const FILE_TREE: FileNode[] = [
  {
    name: 'victim_laptop',
    type: 'folder', path: '/victim_laptop',
    children: [
      {
        name: 'Documents', type: 'folder', path: '/victim_laptop/Documents',
        children: [
          { name: 'work_notes.txt',     type: 'file', path: '/victim_laptop/Documents/work_notes.txt',     size: '12 KB',  modified: '2023-05-14' },
          { name: 'personal_diary.txt', type: 'file', path: '/victim_laptop/Documents/personal_diary.txt', size: '45 KB',  modified: '2023-05-15' },
          { name: 'bank_statements.pdf',type: 'file', path: '/victim_laptop/Documents/bank_statements.pdf',size: '234 KB', modified: '2023-05-10' },
        ],
      },
      {
        name: 'Emails', type: 'folder', path: '/victim_laptop/Emails',
        children: [
          { name: 'inbox.eml',             type: 'file', path: '/victim_laptop/Emails/inbox.eml',             size: '567 KB', modified: '2023-05-16' },
          { name: 'sent.eml',              type: 'file', path: '/victim_laptop/Emails/sent.eml',              size: '234 KB', modified: '2023-05-15' },
          { name: 'suspicious_sender.eml', type: 'file', path: '/victim_laptop/Emails/suspicious_sender.eml', size: '45 KB',  modified: '2023-05-14' },
        ],
      },
      {
        name: 'Downloads', type: 'folder', path: '/victim_laptop/Downloads',
        children: [
          { name: 'installer_unknown.exe', type: 'file', path: '/victim_laptop/Downloads/installer_unknown.exe', size: '2.3 MB', modified: '2023-05-13' },
          { name: 'encrypted_file.bin',    type: 'file', path: '/victim_laptop/Downloads/encrypted_file.bin',    size: '567 KB', modified: '2023-05-12' },
        ],
      },
      {
        name: 'System', type: 'folder', path: '/victim_laptop/System',
        children: [
          { name: 'system_logs.txt', type: 'file', path: '/victim_laptop/System/system_logs.txt', size: '890 KB', modified: '2023-05-16' },
          {
            name: '[Deleted Files]', type: 'folder', path: '/victim_laptop/System/[Deleted Files]',
            children: [
              { name: 'recovered_fragment_1.dat', type: 'file', path: '/victim_laptop/System/[Deleted Files]/recovered_fragment_1.dat', size: '12 KB', modified: '2023-05-13' },
            ],
          },
        ],
      },
    ],
  },
];

/* ── Path → parent path ─────────────────────────────────── */
function getParentPath(p: string): string | null {
  const parts = p.split('/').filter(Boolean);
  if (parts.length === 0) return null;
  if (parts.length === 1) return '/';
  return '/' + parts.slice(0, -1).join('/');
}

/* ── Find node by path ──────────────────────────────────── */
function findNode(nodes: FileNode[], path: string): FileNode | null {
  for (const n of nodes) {
    if (n.path === path) return n;
    if (n.children) {
      const found = findNode(n.children, path);
      if (found) return found;
    }
  }
  return null;
}

/* ── Collect all ancestor paths ─────────────────────────── */
function ancestorPaths(path: string): string[] {
  const result: string[] = [];
  let cur: string | null = path;
  while (cur) {
    result.push(cur);
    cur = getParentPath(cur);
  }
  return result;
}

const fileIcon = (name: string) => {
  if (name.endsWith('.txt'))  return '📄';
  if (name.endsWith('.pdf'))  return '📕';
  if (name.endsWith('.eml'))  return '📧';
  if (name.endsWith('.exe'))  return '⚙️';
  if (name.endsWith('.bin') || name.endsWith('.dat')) return '🔒';
  return '📄';
};

/* ────────────────────────────────────────────────────────────
   FILE CONTENTS
   ──────────────────────────────────────────────────────────── */
const FILE_CONTENTS: Record<string, string> = {
  '/victim_laptop/Documents/work_notes.txt': `=== WORK NOTES - MAY 2023 ===
Author: [Redacted]
Last modified: 2023-05-14 17:42

--- Sprint tasks ---
- Finish API integration by Friday
- Review PR #247 from Minh
- Meeting with client at 14:00 Tue

--- Personal ---
Feeling off lately. Sleep patterns disrupted.
Started getting strange emails again. Deleted them.

Note to self: check if the firewall logs show anything.
Timestamp mismatch on last Git commit? Ask IT.

[Saved auto 05:13:07]`,

  '/victim_laptop/Documents/personal_diary.txt': `=== PERSONAL DIARY ===

April 27, 2023
Received another message today. Same pattern — no sender name,
just a timestamp and a cryptic sentence. I've started saving them
instead of deleting.

May 3, 2023
Told Linh about the messages. She says I'm paranoid.
Maybe. But the laptop felt sluggish today, like something
was running in the background. Checked Task Manager — nothing obvious.

May 14, 2023  ← FLAGGED
The message said: "Stop digging. You know too much."
I've been watching my own shadow for weeks.
I feel like I'm being watched.
Downloaded something from a link in a "security update" email.
God, I hope I didn't make a mistake.

[Entry continues... file truncated]`,

  '/victim_laptop/Documents/bank_statements.pdf': `=== BANK STATEMENT - MAY 2023 ===
Account: **** **** **** 4821
Period: 01/05/2023 – 15/05/2023

DATE        DESCRIPTION                AMOUNT
----------- -------------------------- ---------
2023-05-01  Salary credit              +18,500,000 VND
2023-05-05  Shopee purchase            -340,000 VND
2023-05-08  ATM withdrawal             -2,000,000 VND
2023-05-10  Grab Food                  -85,000 VND
2023-05-13  ATM withdrawal ★          -5,000,000 VND  ← UNUSUALLY HIGH
2023-05-14  Unknown transfer           -1,200,000 VND  ← NO REFERENCE
2023-05-15  Cafe Sunrise               -65,000 VND

ANALYST NOTE: May 13 & 14 withdrawals anomalous.
No matching receipts found on device.`,

  '/victim_laptop/Emails/inbox.eml': `=== EMAIL INBOX ARCHIVE — METADATA EXTRACT ===
Total: 124 emails (6 months)

ANOMALIES DETECTED:
─────────────────────────────────────────────
Message-ID: <null>         ← BLANK SENDER (3 instances)
Received: from UNKNOWN ([??.??.??.??])
X-Forwarding-Agent: tor-relay-node-4
Date: 2023-05-08 03:14:22

Message-ID: <null>
Received: from UNKNOWN ([??.??.??.??])
Date: 2023-05-11 02:58:05

Message-ID: <null>
Received: from UNKNOWN ([??.??.??.??])
Date: 2023-05-14 01:27:18

ANALYST: 3 blank-sender messages via Tor relay.
Standard spam filters bypassed. Timing 02:00–04:00.`,

  '/victim_laptop/Emails/sent.eml': `=== EMAIL SENT FOLDER ===

TO: nhatlinh.gmail.com
DATE: 2023-05-15 10:22
SUBJECT: Hey, weird question

"Linh, have you been getting strange emails lately? Like ones
with no sender name but a real timestamp? I think my account
is compromised. Checking if it's just me."

──────────────────────────────────────
TO: support@kaspersky.com
DATE: 2023-05-13 14:05
SUBJECT: Possible keylogger?

"I ran your free scanner but it came back clean. However I'm
seeing unusual outbound connections in my firewall.
Can you help analyze these logs?"

ANALYST: Victim was actively researching security threats
the day before the suspicious EXE was downloaded.`,

  '/victim_laptop/Emails/suspicious_sender.eml': `=== SUSPICIOUS EMAIL — FORENSIC COPY ===

From: [BLANK]
To: [redacted]@gmail.com
Date: 2023-05-14 01:27:18 UTC
Message-ID: <null>
X-Mailer: [stripped]

Relay path (reconstructed):
  anonymous-proxy-node-14.i2p
  → tor-exit-node-DE-Frankfurt
  → smtp.gmail.com

──── MESSAGE BODY ────────────────────────────
Stop digging. You know too much.
──────────────────────────────────────────────

ANALYST: Single sentence. No attachments.
IP traced to i2p anonymization network.
Timing matches 2:27 AM login attempt in system logs.
THIS IS KEY EVIDENCE — direct contact from suspect.`,

  '/victim_laptop/Downloads/installer_unknown.exe': `=== EXECUTABLE FILE ANALYSIS ===
Filename:   installer_unknown.exe
Hash (MD5): 7a4b2c9f3e1d8a5b6c2f9e4a7b1c3d5e
Size:       2.3 MB
Created:    2023-05-13 15:44:22
Origin:     Downloaded from email link

--- STATIC ANALYSIS ---
PE Header: Valid Windows executable
Certificate: UNSIGNED (high risk)
Imports: WinAPI, Registry, WinSocket

--- BEHAVIORAL FINGERPRINT ---
• Creates: %APPDATA%\\svchost_helper.exe
• Registry: HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run
• Keylogging module detected (KL-lite variant)
• Sends data to: 198.51.100.47 (TOR exit)

CONCLUSION: This is a keylogger installer.
All keystrokes from May 13 onward may be compromised.`,

  '/victim_laptop/Downloads/encrypted_file.bin': `=== BINARY FILE ANALYSIS ===
Filename:   encrypted_file.bin
Size:       567 KB
Entropy:    7.99 (near-maximum → likely encrypted)

Header magic: None (encrypted or obfuscated)
File type guess: AES-256-CBC encrypted container

Possible content: Evidence archive? Backup data?
Decryption key: NOT FOUND ON DEVICE

Status: UNABLE TO DECRYPT without key.`,

  '/victim_laptop/System/system_logs.txt': `=== WINDOWS EVENT VIEWER LOGS — MAY 2023 ===

[CRITICAL] 2023-05-14 02:34:11  EventID 4625 — FAILED LOGON
  Account: ADMIN | Workstation: VICTIM-PC
  Failure reason: Wrong password

[CRITICAL] 2023-05-14 02:35:11  EventID 4625 — FAILED LOGON
  Account: ADMIN | Workstation: VICTIM-PC
  Failure reason: Wrong password (Attempt 2)

[CRITICAL] 2023-05-14 02:36:11  EventID 4625 — FAILED LOGON
  Account: ADMIN | Workstation: VICTIM-PC
  Failure reason: Wrong password (Attempt 3)

[WARNING]  2023-05-14 02:37:04  EventID 4624 — SUCCESSFUL LOGON ★
  Account: ADMIN | Workstation: VICTIM-PC
  Logon type: Network (Type 3)
  Source IP: 10.0.0.1 [LOCAL — suspicious]

ANALYST: Exactly 60-second intervals between attempts.
Automated credential stuffing tool signature.
Logon at 02:37 correlates with anonymous email timestamp.`,

  '/victim_laptop/System/[Deleted Files]/recovered_fragment_1.dat': `=== RECOVERED FILE FRAGMENT ===
Source: Unallocated disk space (forensic recovery)
Recovery confidence: 67%
Estimated deletion date: 2023-05-13

--- PARTIAL CONTENT (corrupted) ---
...Kh[CORRUPTED]ée gặp n[CORRUPTED]ại Café Sunrise
5PM ngày [CORRUPTED]13...
...không [CORRUPTED]ên nói với ai...
...mang theo [CORRUPTED]

--- TRANSLATION ATTEMPT ---
"...meet [NAME?] at Café Sunrise
5PM on [DATE?]13...
...don't [should not?] tell anyone...
...bring [CORRUPTED]"

ANALYST: Meeting reference. May 13 is day before death.
Café Sunrise confirmed real location. Follow up.`,
};

/* ────────────────────────────────────────────────────────────
   KEY EVIDENCE PATHS
   ──────────────────────────────────────────────────────────── */
const KEY_EVIDENCE_PATHS = [
  '/victim_laptop/Documents/personal_diary.txt',
  '/victim_laptop/Emails/inbox.eml',
  '/victim_laptop/Emails/suspicious_sender.eml',
  '/victim_laptop/Downloads/installer_unknown.exe',
  '/victim_laptop/System/system_logs.txt',
];

const KEY_EVIDENCE_LABELS: Record<string, string> = {
  '/victim_laptop/Documents/personal_diary.txt':   'Diary',
  '/victim_laptop/Emails/inbox.eml':               'Inbox',
  '/victim_laptop/Emails/suspicious_sender.eml':   'Threat',
  '/victim_laptop/Downloads/installer_unknown.exe':'EXE',
  '/victim_laptop/System/system_logs.txt':         'Logs',
};

/* ────────────────────────────────────────────────────────────
   COMPONENT
   ──────────────────────────────────────────────────────────── */
export const CaseFilesWindow: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const taggedPaths = useSelector((state: RootState) =>
    Object.values(state.evidence.items).map((ev) => ev.source)
  );

  /* ── Navigation history ─────────────────────────────────── */
  const [currentPath,   setCurrentPath]   = useState('/victim_laptop');
  const [history,       setHistory]       = useState<string[]>(['/victim_laptop']);
  const [historyIndex,  setHistoryIndex]  = useState(0);
  const [addressInput,  setAddressInput]  = useState('/victim_laptop');

  /* ── UI state ───────────────────────────────────────────── */
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(
    new Set(['/victim_laptop'])
  );
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; path: string } | null>(null);
  const [viewingFile, setViewingFile] = useState<{ path: string; title: string } | null>(null);
  const [notification, setNotification] = useState<string | null>(null);
  const [selectedPath, setSelectedPath] = useState('/victim_laptop');

  /* ── Navigation helpers ──────────────────────────────────── */
  const navigateTo = useCallback((path: string) => {
    setCurrentPath(path);
    setAddressInput(path);
    setSelectedPath(path);

    // Expand all ancestors in the tree
    const ancs = new Set(ancestorPaths(path));
    setExpandedFolders((prev) => new Set([...prev, ...ancs]));

    setHistory((prev) => {
      const truncated = prev.slice(0, historyIndex + 1);
      return [...truncated, path];
    });
    setHistoryIndex((i) => i + 1);
  }, [historyIndex]);

  const canGoBack    = historyIndex > 0;
  const canGoForward = historyIndex < history.length - 1;
  const canGoUp      = getParentPath(currentPath) !== null;

  const goBack = () => {
    if (!canGoBack) return;
    const ni = historyIndex - 1;
    const p  = history[ni];
    setHistoryIndex(ni);
    setCurrentPath(p);
    setAddressInput(p);
    setSelectedPath(p);
    const ancs = new Set(ancestorPaths(p));
    setExpandedFolders((prev) => new Set([...prev, ...ancs]));
  };

  const goForward = () => {
    if (!canGoForward) return;
    const ni = historyIndex + 1;
    const p  = history[ni];
    setHistoryIndex(ni);
    setCurrentPath(p);
    setAddressInput(p);
    setSelectedPath(p);
    const ancs = new Set(ancestorPaths(p));
    setExpandedFolders((prev) => new Set([...prev, ...ancs]));
  };

  const goUp = () => {
    const parent = getParentPath(currentPath);
    if (parent) navigateTo(parent);
  };

  const handleAddressKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const node = findNode(FILE_TREE, addressInput.trim());
      if (node) {
        navigateTo(node.path);
      } else {
        showNotification('⚠ Path not found');
        setAddressInput(currentPath);
      }
    }
    if (e.key === 'Escape') setAddressInput(currentPath);
  };

  /* ── Toggle folder ──────────────────────────────────────── */
  const toggleFolder = (path: string) => {
    const next = new Set(expandedFolders);
    if (next.has(path)) next.delete(path);
    else next.add(path);
    setExpandedFolders(next);
  };

  /* ── Open file viewer ───────────────────────────────────── */
  const openFile = (path: string) => {
    const data = PHASE1_FILES[path];
    const title = data?.title ?? path.split('/').pop() ?? 'File';
    setViewingFile({ path, title });
    setContextMenu(null);
  };

  /* ── Tag as evidence ────────────────────────────────────── */
  const handleTagEvidence = useCallback((path: string) => {
    const data = PHASE1_FILES[path];
    if (!data) { showNotification('⚠ No evidence data for this file'); return; }
    if (taggedPaths.includes(path)) { showNotification('Already tagged as evidence'); return; }

    const ev: Evidence = {
      id: `ev-${Date.now()}`,
      type: data.type as EvidenceType,
      title: data.title,
      description: data.description,
      source: path,
      confidence: data.confidence ?? 0.5,
      isKeyEvidence: data.isKeyEvidence ?? false,
      foundAt: Date.now(),
      tags: data.tags ?? [],
    };
    dispatch(addEvidence(ev));
    dispatch(incrementEvidenceCount());
    if ((data.confidence ?? 0.5) < 0.5) dispatch(increaseDoubt(3));
    else if ((data.confidence ?? 0.5) >= 0.85) dispatch(decreaseDoubt(2));
    showNotification(`✓ Tagged: "${data.title}"`);
    setContextMenu(null);
  }, [dispatch, taggedPaths]);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 2500);
  };

  /* ── Breadcrumb segments from currentPath ───────────────── */
  const breadcrumbs = (() => {
    const parts = currentPath.split('/').filter(Boolean);
    const segs: { label: string; path: string }[] = [];
    let acc = '';
    for (const p of parts) {
      acc += '/' + p;
      segs.push({ label: p, path: acc });
    }
    return segs;
  })();

  /* ── Render tree ────────────────────────────────────────── */
  const renderTree = (nodes: FileNode[], depth = 0): React.ReactNode =>
    nodes.map((node) => {
      const isExpanded = expandedFolders.has(node.path);
      const isTagged   = taggedPaths.includes(node.path);
      const isSelected = selectedPath === node.path;
      const isKeyFile  = PHASE1_FILES[node.path]?.isKeyEvidence;
      const isCurrent  = node.path === currentPath && node.type === 'folder';

      return (
        <div key={node.path}>
          <div
            id={`file-row-${node.path.replace(/\//g, '-').replace(/[\[\]]/g, '')}`}
            className={`file-tree-row${isSelected ? ' selected' : ''}${isCurrent ? ' current-folder' : ''}`}
            title={node.type === 'file' ? 'Click to view • Double-click to tag as evidence' : undefined}
            style={{ paddingLeft: depth * 14 + 4, cursor: node.type === 'file' ? 'pointer' : 'default' }}
            onClick={() => {
              setSelectedPath(node.path);
              setContextMenu(null);
              if (node.type === 'folder') {
                toggleFolder(node.path);
                navigateTo(node.path);
              } else {
                openFile(node.path);
              }
            }}
            onDoubleClick={() => {
              if (node.type === 'file') handleTagEvidence(node.path);
            }}
            onContextMenu={(e) => {
              e.preventDefault();
              setSelectedPath(node.path);
              setContextMenu({ x: e.clientX, y: e.clientY, path: node.path });
            }}
          >
            {node.type === 'folder' ? (
              <span style={{ width: 14, display: 'inline-block', textAlign: 'center', fontSize: 9, color: '#666' }}>
                {isExpanded ? '▼' : '▶'}
              </span>
            ) : (
              <span style={{ width: 14, display: 'inline-block' }} />
            )}

            <span style={{ marginRight: 4 }}>
              {node.type === 'folder' ? (isExpanded ? '📂' : '📁') : fileIcon(node.name)}
            </span>

            <span style={{ flex: 1, fontWeight: isKeyFile ? 'bold' : 'normal', color: isKeyFile ? '#0a246a' : '#000' }}>
              {node.name}
            </span>

            {isTagged && (
              <span style={{ background: '#006400', color: '#fff', fontSize: 9, padding: '0 3px', borderRadius: 2, marginLeft: 4, flexShrink: 0 }}>
                ✓ TAGGED
              </span>
            )}
            {isKeyFile && !isTagged && (
              <span style={{ color: '#cc8800', fontSize: 10, marginLeft: 4, flexShrink: 0 }}>★</span>
            )}
            {node.size && (
              <span style={{ color: '#666', fontSize: 9, marginLeft: 8, flexShrink: 0, minWidth: 50, textAlign: 'right' }}>
                {node.size}
              </span>
            )}
          </div>

          {node.type === 'folder' && isExpanded && node.children && (
            <div>{renderTree(node.children, depth + 1)}</div>
          )}
        </div>
      );
    });

  return (
    <div className="case-files-window">
      {/* ── WIN98 Toolbar ──────────────────────────────────── */}
      <div className="explorer-toolbar">
        {/* Back */}
        <button
          id="btn-nav-back"
          className="toolbar-btn"
          disabled={!canGoBack}
          onClick={goBack}
          title="Back (Alt+←)"
        >
          <span style={{ fontSize: 14 }}>◀</span>
          <span style={{ fontSize: 10, marginLeft: 2 }}>Back</span>
          <span style={{
            fontSize: 8,
            marginLeft: 1,
            color: canGoBack ? '#000' : '#aaa',
            borderLeft: '3px solid transparent',
            borderRight: '3px solid transparent',
            borderTop: `4px solid ${canGoBack ? '#000' : '#aaa'}`,
            display: 'inline-block',
            verticalAlign: 'middle',
          }} />
        </button>

        {/* Forward */}
        <button
          id="btn-nav-forward"
          className="toolbar-btn"
          disabled={!canGoForward}
          onClick={goForward}
          title="Forward (Alt+→)"
        >
          <span style={{ fontSize: 14 }}>▶</span>
          <span style={{ fontSize: 10, marginLeft: 2 }}>Forward</span>
        </button>

        {/* Up */}
        <button
          id="btn-nav-up"
          className="toolbar-btn"
          disabled={!canGoUp}
          onClick={goUp}
          title="Up one level"
        >
          <span style={{ fontSize: 14 }}>⬆</span>
          <span style={{ fontSize: 10, marginLeft: 2 }}>Up</span>
        </button>

        <div className="toolbar-sep" />

        {/* Search */}
        <button className="toolbar-btn" title="Search" onClick={() => showNotification('🔍 Search not implemented in demo')}>
          <span style={{ fontSize: 14 }}>🔍</span>
          <span style={{ fontSize: 10, marginLeft: 2 }}>Search</span>
        </button>

        <div className="toolbar-sep" />

        {/* Folders toggle */}
        <button className="toolbar-btn" title="Folders">
          <span style={{ fontSize: 14 }}>📁</span>
          <span style={{ fontSize: 10, marginLeft: 2 }}>Folders</span>
        </button>
      </div>

      {/* ── Address bar with Breadcrumb ────────────────────── */}
      <div className="address-bar">
        <span style={{ fontSize: 10, color: '#444', marginRight: 6, flexShrink: 0 }}>Address:</span>

        {/* Breadcrumb pills */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 2, marginRight: 4 }}>
          {breadcrumbs.map((seg, i) => (
            <React.Fragment key={seg.path}>
              {i > 0 && <span style={{ fontSize: 10, color: '#888' }}>›</span>}
              <button
                className="breadcrumb-btn"
                onClick={() => navigateTo(seg.path)}
                title={seg.path}
              >
                {seg.label}
              </button>
            </React.Fragment>
          ))}
        </div>

        <input
          id="case-files-address"
          className="win95-input"
          value={addressInput}
          onChange={(e) => setAddressInput(e.target.value)}
          onKeyDown={handleAddressKeyDown}
          onFocus={(e) => e.target.select()}
          style={{ flex: 1, fontFamily: 'Courier New, monospace', fontSize: 11 }}
          title="Type a path and press Enter to navigate"
        />

        {/* Go button */}
        <button
          id="btn-address-go"
          className="toolbar-btn"
          style={{ marginLeft: 4, minWidth: 30, padding: '0 6px' }}
          onClick={() => {
            const node = findNode(FILE_TREE, addressInput.trim());
            if (node) navigateTo(node.path);
            else { showNotification('⚠ Path not found'); setAddressInput(currentPath); }
          }}
          title="Go"
        >
          Go
        </button>
      </div>

      {/* ── Key evidence tracker ─────────────────────────────── */}
      <KeyEvidenceTracker taggedPaths={taggedPaths} />

      {/* ── File browser ────────────────────────────────────── */}
      <div className="file-browser">
        {renderTree(FILE_TREE)}
      </div>

      {/* ── Status bar ──────────────────────────────────────── */}
      <div className="explorer-statusbar">
        <span>{Object.values(PHASE1_FILES).length} objects</span>
        <span style={{ marginLeft: 12 }}>
          {taggedPaths.length} tagged
        </span>
        {selectedPath && selectedPath !== '/victim_laptop' && (
          <span style={{ marginLeft: 12, color: '#0a246a' }}>
            Selected: {selectedPath.split('/').pop()}
          </span>
        )}
      </div>

      {/* ── Toast notification ───────────────────────────────── */}
      {notification && (
        <div style={{
          position: 'absolute', bottom: 28, left: '50%', transform: 'translateX(-50%)',
          background: '#0a246a', color: 'white', padding: '4px 12px', fontSize: 11,
          border: '1px solid #6db1e8', boxShadow: '2px 2px 4px rgba(0,0,0,0.4)',
          zIndex: 9999, whiteSpace: 'nowrap',
        }}>
          {notification}
        </div>
      )}

      {/* ── Context Menu ────────────────────────────────────── */}
      {contextMenu && (
        <>
          <div
            style={{ position: 'fixed', inset: 0, zIndex: 4999 }}
            onClick={() => setContextMenu(null)}
            onContextMenu={(e) => { e.preventDefault(); setContextMenu(null); }}
          />
          <div
            id="case-files-context-menu"
            className="context-menu"
            style={{ left: contextMenu.x, top: contextMenu.y, zIndex: 5000 }}
            onContextMenu={(e) => e.preventDefault()}
          >
            {PHASE1_FILES[contextMenu.path] && (
              <div id="ctx-tag-evidence" className="context-menu-item"
                onClick={() => handleTagEvidence(contextMenu.path)}>
                <span className="context-menu-item-icon">🏷️</span>
                {taggedPaths.includes(contextMenu.path) ? '✓ Already Tagged' : 'Tag as Evidence'}
              </div>
            )}
            <div id="ctx-view-content" className="context-menu-item"
              onClick={() => openFile(contextMenu.path)}>
              <span className="context-menu-item-icon">👁️</span>
              View Content
            </div>
            {findNode(FILE_TREE, contextMenu.path)?.type === 'folder' && (
              <div className="context-menu-item"
                onClick={() => { navigateTo(contextMenu.path); setContextMenu(null); }}>
                <span className="context-menu-item-icon">📂</span>
                Open
              </div>
            )}
            <div className="context-menu-sep" />
            <div id="ctx-properties" className="context-menu-item"
              onClick={() => setContextMenu(null)}>
              <span className="context-menu-item-icon">📋</span>
              Properties
            </div>
          </div>
        </>
      )}

      {/* ── File Content Viewer Modal ────────────────────────── */}
      {viewingFile && (
        <FileContentViewer
          path={viewingFile.path}
          title={viewingFile.title}
          onClose={() => setViewingFile(null)}
          onTag={() => { handleTagEvidence(viewingFile.path); setViewingFile(null); }}
          isTagged={taggedPaths.includes(viewingFile.path)}
        />
      )}
    </div>
  );
};

/* ────────────────────────────────────────────────────────────
   KEY EVIDENCE TRACKER
   ──────────────────────────────────────────────────────────── */
const KeyEvidenceTracker: React.FC<{ taggedPaths: string[] }> = ({ taggedPaths }) => {
  const found = KEY_EVIDENCE_PATHS.filter((p) => taggedPaths.includes(p)).length;
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 6,
      padding: '3px 6px', background: '#c0c0c0',
      borderBottom: '1px solid #808080', flexShrink: 0, flexWrap: 'wrap',
    }}>
      <span style={{ fontSize: 10, fontWeight: 'bold', color: '#0a0a50', flexShrink: 0 }}>
        Key Evidence: {found}/{KEY_EVIDENCE_PATHS.length}
      </span>
      {KEY_EVIDENCE_PATHS.map((path) => {
        const tagged = taggedPaths.includes(path);
        return (
          <span key={path} title={path.split('/').pop()} style={{
            fontSize: 9, padding: '1px 5px', border: '1px solid',
            borderColor: tagged ? '#005500' : '#999',
            background: tagged ? '#e0ffe0' : '#fff',
            color: tagged ? '#005500' : '#666', borderRadius: 2,
          }}>
            {tagged ? '✓' : '○'} {KEY_EVIDENCE_LABELS[path]}
          </span>
        );
      })}
    </div>
  );
};

/* ────────────────────────────────────────────────────────────
   FILE CONTENT VIEWER MODAL
   ──────────────────────────────────────────────────────────── */
interface FileContentViewerProps {
  path: string; title: string;
  onClose: () => void; onTag: () => void; isTagged: boolean;
}

const FileContentViewer: React.FC<FileContentViewerProps> = ({ path, title, onClose, onTag, isTagged }) => {
  const content    = FILE_CONTENTS[path];
  const hasEvData  = !!PHASE1_FILES[path];
  const isKey      = PHASE1_FILES[path]?.isKeyEvidence;

  return (
    <>
      <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 24000 }} onClick={onClose} />
      <div id="file-content-viewer" style={{
        position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
        width: 560, maxHeight: '70vh', display: 'flex', flexDirection: 'column',
        zIndex: 24001, background: '#c0c0c0',
        borderTop: '2px solid #fff', borderLeft: '2px solid #fff',
        borderRight: '2px solid #000', borderBottom: '2px solid #000',
        boxShadow: 'inset 1px 1px 0 #dfdfdf, inset -1px -1px 0 #404040, 6px 6px 12px rgba(0,0,0,0.5)',
      }}>
        <div className="win98-title-bar" style={{ cursor: 'default' }}>
          <div className="win98-title-icon">📄</div>
          <div className="win98-title-text">{title}{isKey ? ' ★' : ''}</div>
          <div className="win98-title-buttons">
            <button className="win98-ctrl-btn close" onClick={onClose} id="file-viewer-close">✕</button>
          </div>
        </div>

        {hasEvData && (
          <div style={{ background: '#f0e8c0', borderBottom: '1px solid #c0a830', padding: '4px 8px', fontSize: 10, color: '#604000', display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
            <span>{isKey ? '★ KEY EVIDENCE' : 'Evidence'}</span>
            <span>|</span>
            <span>Type: {PHASE1_FILES[path]?.type}</span>
            <span>|</span>
            <span>Confidence: {Math.round((PHASE1_FILES[path]?.confidence ?? 0.5) * 100)}%</span>
          </div>
        )}

        <div style={{
          flex: 1, overflow: 'auto', padding: 10,
          fontFamily: 'Courier New, monospace', fontSize: 11, lineHeight: 1.5,
          whiteSpace: 'pre-wrap', wordWrap: 'break-word',
          background: '#fff8f0', border: '2px inset #808080', margin: 6, color: '#111',
        }}>
          {content ?? '[ No content preview available for this file type ]'}
        </div>

        {hasEvData && PHASE1_FILES[path]?.description && (
          <div style={{ fontSize: 10, padding: '4px 8px', color: '#333', background: '#e8e8e8', borderTop: '1px solid #999', flexShrink: 0 }}>
            📋 <em>{PHASE1_FILES[path].description}</em>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6, padding: '6px 8px', borderTop: '1px solid #dfdfdf', flexShrink: 0 }}>
          {hasEvData && !isTagged && (
            <button id="file-viewer-tag" className="button-win" onClick={onTag} style={{ background: '#e0ffe0', fontWeight: 'bold' }}>
              🏷️ Tag as Evidence
            </button>
          )}
          {isTagged && (
            <button className="button-win" disabled style={{ color: '#006400' }}>✓ Tagged</button>
          )}
          <button id="file-viewer-ok" className="button-win" onClick={onClose}>OK</button>
        </div>
      </div>
    </>
  );
};
