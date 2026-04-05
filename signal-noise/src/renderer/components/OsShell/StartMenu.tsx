import React, { useState } from 'react';

interface StartMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenWindow: (
    componentType: 'case-files' | 'evidence-board' | 'system' | 'email' | 'file-explorer' | 'system-logs',
    title: string,
    icon?: string
  ) => void;
}

/* ── Shutdown dialog ─────────────────────────────────────── */
const ShutdownDialog: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [action, setAction] = useState<'shutdown' | 'restart' | 'logoff'>('shutdown');
  const [done, setDone] = useState(false);

  const handleOk = () => {
    setDone(true);
    if (action === 'shutdown') {
      setTimeout(() => {
        document.body.style.background = '#000';
        document.body.innerHTML = `<div style="color:#fff;font-family:'Courier New';font-size:14px;padding:40px">
          It is now safe to turn off your computer.<br/><br/>
          <span style="font-size:11px;color:#888">Press F5 to restart the simulation.</span>
        </div>`;
      }, 1500);
    } else if (action === 'restart') {
      setTimeout(() => window.location.reload(), 1500);
    } else {
      onClose();
    }
  };

  return (
    <>
      <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 29999 }} />
      <div style={{
        position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
        width: 380, zIndex: 30000,
        background: '#c0c0c0',
        borderTop: '2px solid #fff', borderLeft: '2px solid #fff',
        borderRight: '2px solid #000', borderBottom: '2px solid #000',
        boxShadow: '4px 4px 8px rgba(0,0,0,0.5)',
      }}>
        {/* Title bar */}
        <div style={{
          background: 'linear-gradient(90deg,#0a246a,#a6caf0)',
          color: '#fff', padding: '3px 6px',
          display: 'flex', alignItems: 'center', gap: 6,
          fontSize: 11, fontWeight: 'bold',
        }}>
          <span>🔴</span> Shut Down Windows
        </div>

        <div style={{ padding: '16px 20px' }}>
          {done ? (
            <div style={{ textAlign: 'center', fontSize: 12, padding: 10 }}>
              {action === 'shutdown' ? '🔴 Shutting down...' : action === 'restart' ? '🔄 Restarting...' : '👋 Logging off...'}
            </div>
          ) : (
            <>
              <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
                {/* Windows logo */}
                <div style={{ flexShrink: 0 }}>
                  <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                    <rect x="0"  y="0"  width="22" height="22" fill="#f25022"/>
                    <rect x="26" y="0"  width="22" height="22" fill="#7fba00"/>
                    <rect x="0"  y="26" width="22" height="22" fill="#00a4ef"/>
                    <rect x="26" y="26" width="22" height="22" fill="#ffb900"/>
                  </svg>
                </div>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 'bold', marginBottom: 8 }}>
                    What do you want the computer to do?
                  </div>
                  {[
                    { value: 'shutdown' as const, label: 'Shut down', desc: 'Ends your session and shuts down Windows.' },
                    { value: 'restart'  as const, label: 'Restart',   desc: 'Ends your session and restarts Windows.' },
                    { value: 'logoff'   as const, label: 'Log off',   desc: 'Closes your session and returns to login.' },
                  ].map((opt) => (
                    <label key={opt.value} style={{
                      display: 'flex', alignItems: 'flex-start', gap: 6,
                      marginBottom: 8, cursor: 'pointer', fontSize: 11,
                    }}>
                      <input
                        type="radio"
                        name="shutdown-action"
                        value={opt.value}
                        checked={action === opt.value}
                        onChange={() => setAction(opt.value)}
                        style={{ marginTop: 2 }}
                      />
                      <div>
                        <strong>{opt.label}</strong>
                        <div style={{ fontSize: 10, color: '#444' }}>{opt.desc}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div style={{ borderTop: '1px solid #808080', paddingTop: 10, display: 'flex', justifyContent: 'center', gap: 6 }}>
                <button className="button-win" style={{ minWidth: 70 }} onClick={handleOk}>OK</button>
                <button className="button-win" style={{ minWidth: 70 }} onClick={onClose}>Cancel</button>
                <button className="button-win" style={{ minWidth: 70 }} onClick={() => {}}>Help</button>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
};

/* ── Run dialog ──────────────────────────────────────────── */
const RunDialog: React.FC<{
  onClose: () => void;
  onOpenWindow: StartMenuProps['onOpenWindow'];
}> = ({ onClose, onOpenWindow }) => {
  const [cmd, setCmd] = useState('');
  const [err, setErr] = useState('');

  const RUN_COMMANDS: Record<string, [StartMenuProps['onOpenWindow'] extends (a: infer A, ...r: any[]) => any ? A : never, string, string]> = {
    'casefiles': ['case-files',    'Case Files',    '📁'],
    'evidence':  ['evidence-board','Evidence Board','📋'],
    'explorer':  ['file-explorer', 'File Explorer', '🗂️'],
    'outlook':   ['email',         'Outlook Express','📧'],
    'notepad':   ['case-files',    'Case Files',    '📄'],
    'system':    ['system-logs',   'System Logs',   '⬛'],
  };

  const handleRun = () => {
    const lower = cmd.trim().toLowerCase();
    const entry = RUN_COMMANDS[lower];
    if (entry) {
      onOpenWindow(entry[0], entry[1], entry[2]);
      onClose();
    } else if (lower === 'cmd' || lower === 'command') {
      onOpenWindow('system', 'Terminal', '⬛');
      onClose();
    } else {
      setErr(`Windows cannot find '${cmd}'. Make sure you typed the name correctly, then try again.`);
    }
  };

  return (
    <>
      <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 29999 }} onClick={onClose} />
      <div style={{
        position: 'fixed', top: '40%', left: '50%', transform: 'translate(-50%,-50%)',
        width: 360, zIndex: 30000,
        background: '#c0c0c0',
        borderTop: '2px solid #fff', borderLeft: '2px solid #fff',
        borderRight: '2px solid #000', borderBottom: '2px solid #000',
        boxShadow: '4px 4px 8px rgba(0,0,0,0.5)',
      }}>
        <div style={{
          background: 'linear-gradient(90deg,#0a246a,#a6caf0)',
          color: '#fff', padding: '3px 6px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          fontSize: 11, fontWeight: 'bold',
        }}>
          <span>▶️ Run</span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: 12 }}>✕</button>
        </div>

        <div style={{ padding: 16, fontSize: 11 }}>
          <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
            <span style={{ fontSize: 28 }}>▶️</span>
            <div>
              <div style={{ marginBottom: 6 }}>
                Type the name of a program, folder, document, or Internet resource, and Windows will open it for you.
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ flexShrink: 0 }}>Open:</span>
                <input
                  autoFocus
                  className="win95-input"
                  value={cmd}
                  onChange={(e) => { setCmd(e.target.value); setErr(''); }}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleRun(); if (e.key === 'Escape') onClose(); }}
                  style={{ flex: 1 }}
                  placeholder="e.g. explorer, outlook, evidence"
                  list="run-suggestions"
                />
                <datalist id="run-suggestions">
                  <option value="explorer" />
                  <option value="outlook" />
                  <option value="casefiles" />
                  <option value="evidence" />
                  <option value="cmd" />
                </datalist>
              </div>
              {err && <div style={{ color: 'red', fontSize: 10, marginTop: 4 }}>{err}</div>}
            </div>
          </div>

          <div style={{ borderTop: '1px solid #808080', paddingTop: 10, display: 'flex', justifyContent: 'flex-end', gap: 6 }}>
            <button className="button-win" style={{ minWidth: 60 }} onClick={handleRun}>OK</button>
            <button className="button-win" style={{ minWidth: 60 }} onClick={onClose}>Cancel</button>
            <button className="button-win" style={{ minWidth: 60 }}>Browse...</button>
          </div>
        </div>
      </div>
    </>
  );
};

/* ── Main Start Menu ─────────────────────────────────────── */
export const StartMenu: React.FC<StartMenuProps> = ({ isOpen, onClose, onOpenWindow }) => {
  const [showShutdown, setShowShutdown] = useState(false);
  const [showRun,      setShowRun]      = useState(false);

  if (!isOpen) return null;

  const open = (
    type: 'case-files' | 'evidence-board' | 'system' | 'email' | 'file-explorer' | 'system-logs',
    title: string,
    icon: string
  ) => {
    onOpenWindow(type, title, icon);
    onClose();
  };

  return (
    <>
      {/* Click-away overlay */}
      <div style={{ position: 'fixed', inset: 0, zIndex: 19999 }} onClick={onClose} />

      {/* ── Start Menu Panel ─────────────────────────────── */}
      <div
        id="start-menu"
        className="start-menu"
        onClick={(e) => e.stopPropagation()}
        role="menu"
        aria-label="Start menu"
      >
        {/* ── Header ──────────────────────────────────────── */}
        <div className="start-menu-header">
          <div className="start-menu-avatar">🕵️</div>
          <div className="start-menu-username">Khai Nguyễn</div>
        </div>

        {/* ── Body ─────────────────────────────────────────── */}
        <div className="start-menu-body">

          {/* LEFT PANEL */}
          <div className="start-menu-left">
            <div style={{ fontSize: 10, fontWeight: 'bold', color: '#666', padding: '2px 8px 4px', borderBottom: '1px solid #ccc' }}>
              Pinned programs
            </div>

            <div className="start-menu-item" id="sm-case-files" role="menuitem" onClick={() => open('case-files', 'Case Files – M0L0CH Investigation', '📁')}>
              <div className="start-menu-item-icon">📁</div>
              <div className="start-menu-item-text">
                <div className="start-menu-item-label">Case Files</div>
                <div className="start-menu-item-desc">Browse investigation files</div>
              </div>
            </div>

            <div className="start-menu-item" id="sm-evidence" role="menuitem" onClick={() => open('evidence-board', 'Evidence Board', '📋')}>
              <div className="start-menu-item-icon">📋</div>
              <div className="start-menu-item-text">
                <div className="start-menu-item-label">Evidence Board</div>
                <div className="start-menu-item-desc">Manage collected evidence</div>
              </div>
            </div>

            <div className="start-menu-item" id="sm-file-explorer" role="menuitem" onClick={() => open('file-explorer', 'File Explorer', '🗂️')}>
              <div className="start-menu-item-icon">🗂️</div>
              <div className="start-menu-item-text">
                <div className="start-menu-item-label">File Explorer</div>
                <div className="start-menu-item-desc">Browse file system</div>
              </div>
            </div>

            <div className="start-menu-item" id="sm-email" role="menuitem" onClick={() => open('email', 'Outlook Express', '📧')}>
              <div className="start-menu-item-icon">📧</div>
              <div className="start-menu-item-text">
                <div className="start-menu-item-label">Outlook Express</div>
                <div className="start-menu-item-desc">Email client</div>
              </div>
            </div>

            <div className="start-menu-item" id="sm-terminal" role="menuitem" onClick={() => open('system-logs', 'System Event Logs', '⬛')}>
              <div className="start-menu-item-icon">⬛</div>
              <div className="start-menu-item-text">
                <div className="start-menu-item-label">System Logs</div>
                <div className="start-menu-item-desc">Event logs viewer</div>
              </div>
            </div>

            <div className="start-menu-sep" />

            <div className="start-menu-item" id="sm-all-programs" role="menuitem" style={{ color: '#666' }}>
              <div className="start-menu-item-icon">📌</div>
              <div className="start-menu-item-text">
                <div className="start-menu-item-label">All Programs ▶</div>
              </div>
            </div>
          </div>

          {/* RIGHT PANEL */}
          <div className="start-menu-right">
            <div style={{ fontSize: 10, fontWeight: 'bold', color: '#003399', padding: '2px 8px 4px', borderBottom: '1px solid #a0c0e0', marginBottom: 2 }}>
              Places
            </div>

            <div className="start-menu-right-item" id="sm-my-documents" role="menuitem"
              onClick={() => { open('case-files', 'Case Files – M0L0CH Investigation', '📄'); }}>
              <div className="start-menu-right-icon">📄</div>
              <span>My Documents</span>
            </div>

            <div className="start-menu-right-item" id="sm-my-computer" role="menuitem"
              onClick={() => { open('file-explorer', 'My Computer', '💻'); }}>
              <div className="start-menu-right-icon">💻</div>
              <span>My Computer</span>
            </div>

            <div className="start-menu-right-item" id="sm-my-network" role="menuitem"
              onClick={() => { open('system', 'Network Connections', '🌐'); }}>
              <div className="start-menu-right-icon">🌐</div>
              <span>My Network Places</span>
            </div>

            <div className="start-menu-right-item" id="sm-recycle" role="menuitem"
              onClick={() => {
                alert('The Recycle Bin is empty.\n\n(Or is it?)');
                onClose();
              }}>
              <div className="start-menu-right-icon">🗑️</div>
              <span>Recycle Bin</span>
            </div>

            <div className="start-menu-sep" />

            <div className="start-menu-right-item" id="sm-control-panel" role="menuitem"
              onClick={() => {
                alert('Control Panel\n\nThis feature is not available in SIGNAL/NOISE demo.');
                onClose();
              }}>
              <div className="start-menu-right-icon">⚙️</div>
              <span>Control Panel</span>
            </div>

            <div className="start-menu-right-item" id="sm-run" role="menuitem"
              onClick={() => { setShowRun(true); onClose(); }}>
              <div className="start-menu-right-icon">▶️</div>
              <span>Run...</span>
            </div>
          </div>
        </div>

        {/* ── Footer ──────────────────────────────────────── */}
        <div className="start-menu-footer">
          <div className="start-menu-footer-btn" id="sm-log-off" role="menuitem"
            onClick={() => { setShowShutdown(true); onClose(); }}>
            🏳️ Log Off
          </div>
          <div className="start-menu-footer-btn" id="sm-shutdown" role="menuitem"
            onClick={() => { setShowShutdown(true); onClose(); }}>
            🔴 Shut Down
          </div>
        </div>
      </div>

      {/* Sub-dialogs rendered outside the start menu */}
      {showShutdown && <ShutdownDialog onClose={() => setShowShutdown(false)} />}
      {showRun      && <RunDialog onClose={() => setShowRun(false)} onOpenWindow={onOpenWindow} />}
    </>
  );
};
