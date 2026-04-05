import React, { useState } from 'react';

const SYSTEM_LOGS = `[04/02/2024 14:32:15] FS0: Mounted FAT32 (\\Device\\HarddiskVolume2)
[04/02/2024 14:32:16] KERNEL: 4 CPU(s) initialized
[04/02/2024 14:32:21] SVCHOST: Service Control started
[04/02/2024 14:32:22] SERVICE: DHCP client started
[04/02/2024 14:32:23] SERVICE: DNS resolver started
[04/02/2024 14:33:45] SECURITY: User 'Admin' logged in
[04/02/2024 14:34:01] NETWORK: Ethernet adapter connected (IP: 192.168.1.105)
[04/02/2024 14:34:02] WD_CTLR: Hard drive detected - Model: SEAGATE ST500
[04/02/2024 14:34:10] EVENT: File access logged: C:\\Users\\Admin\\Documents\\...
[03/29/2024 23:47:02] RUNTIME: Unknown process spawned (PID: 4821) from email attachment
[03/29/2024 23:47:03] WARNING: File modification detected in System32 directory
[03/29/2024 23:47:05] WARNING: Outbound connection to 198.51.100.47:443 (HTTPS)
[03/29/2024 23:47:06] SECURITY: Registry access attempt - HKCU\\\\Software\\\\Microsoft\\\\Windows
[03/27/2024 02:14:22] RUNTIME: Process 'svchost_helper.exe' started from %APPDATA%
[03/27/2024 02:14:23] WARNING: Keylogging module loaded (signature: KL-lite-v2)
[03/27/2024 02:14:24] WARNING: Screen capture capability detected
[03/27/2024 02:14:25] NETWORK: Encrypted data transmission to 198.51.100.47:443
[03/18/2024 09:45:32] BOOT: Windows Professional  [v6.1.7601]
[03/15/2024 17:22:14] FS0: NTFS directory recovery initiated
[03/15/2024 17:22:15] FS0: Recovering deleted file (size: 8192 bytes) -> recovered_fragment_1.dat
[03/13/2024 15:44:38] EVENT: Executable downloaded from external email link
[03/13/2024 15:44:39] SECURITY: Unsigned executable flagged but allowed to run
[03/13/2024 15:44:40] WARNING: Multiple failed login attempts logged
`;

export const SystemLogsWindow: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [highlightWarnings, setHighlightWarnings] = useState(false);

  const entries = SYSTEM_LOGS.split('\n').filter((e) => e.trim());
  const filtered = entries.filter((entry) => {
    if (!searchTerm) return true;
    return entry.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const displayed = highlightWarnings
    ? filtered.filter((e) => e.includes('WARNING') || e.includes('ERROR'))
    : filtered;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#000', color: '#0f0', fontFamily: '"Consolas", "Courier New", monospace', fontSize: 10 }}>
      {/* ── Toolbar ─────────────────────────────────────── */}
      <div style={{ padding: '6px 8px', background: '#222', borderBottom: '1px solid #0f0', display: 'flex', gap: 6, alignItems: 'center' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer', fontSize: 10 }}>
          <input
            type="checkbox"
            checked={highlightWarnings}
            onChange={(e) => setHighlightWarnings(e.target.checked)}
          />
          <span>Warnings Only</span>
        </label>
        <input
          type="text"
          placeholder="Search logs..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            marginLeft: 'auto',
            padding: '4px 6px',
            background: '#111',
            color: '#0f0',
            border: '1px solid #0f0',
            fontFamily: 'inherit',
            fontSize: 9,
          }}
        />
      </div>

      {/* ── Log Entries ─────────────────────────────────── */}
      <div style={{ flex: 1, overflow: 'auto', padding: '8px', whiteSpace: 'pre-wrap', wordWrap: 'break-word', lineHeight: 1.4 }}>
        {displayed.map((entry, i) => {
          const isWarning = entry.includes('WARNING');
          const isError = entry.includes('ERROR');
          const isKeylog = entry.includes('Keylogging');
          const isSuspicious = entry.includes('Unknown process') || entry.includes('svchost_helper');

          let color = '#0f0'; // Default green
          if (isWarning) color = '#ff0';   // Yellow
          if (isError) color = '#f00';     // Red
          if (isKeylog || isSuspicious) color = '#f0f'; // Magenta (HIGH ALERT)

          return (
            <div key={i} style={{ color }}>
              {entry}
            </div>
          );
        })}
      </div>

      {/* ── Status Bar ──────────────────────────────────── */}
      <div style={{ padding: '4px 8px', background: '#222', borderTop: '1px solid #0f0', fontSize: 9 }}>
        {displayed.length} entries • {filtered.filter((e) => e.includes('WARNING')).length} warnings
      </div>
    </div>
  );
};
