import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { addEvidence } from '../../store/evidenceSlice';
import { incrementEvidenceCount, increaseDoubt, decreaseDoubt } from '../../store/gameSlice';
import { Evidence } from '../../types/Evidence';
import { v4 as uuidv4 } from 'uuid';

interface EmailMessage {
  id: string;
  from: string;
  to: string;
  subject: string;
  body: string;
  timestamp: string;
  isRead: boolean;
  folder: 'inbox' | 'sent' | 'drafts' | 'trash';
}

const EMAILS: EmailMessage[] = [
  {
    id: '1',
    from: 'Captain.Khai@police.vn',
    to: 'khai.nguyen@investigation.local',
    subject: 'RE: M0L0CH Case - New Evidence Found',
    timestamp: '04/02/2024 14:32',
    isRead: false,
    folder: 'inbox',
    body: `Captain Khai,\n\nWe've discovered additional evidence related to the M0L0CH case.\nThe forensic analysis of the laptop shows:\n- Timeline inconsistencies in digital traces\n- Multiple user accounts with suspicious activity\n- Hidden partition containing encrypted files\n\nThe victim's phone records indicate contact with unknown numbers in the 48 hours before death.\n\nRecommend immediate follow-up on:\n1. Network provider records\n2. Forensic analysis of the HDD\n3. Interview with known associates\n\nBest regards,\nDetective Park`,
  },
  {
    id: '2',
    from: 'forensic.lab@police.vn',
    to: 'khai.nguyen@investigation.local',
    subject: 'Forensic Analysis Report - Victim Laptop',
    timestamp: '04/01/2024 10:15',
    isRead: true,
    folder: 'inbox',
    body: `Forensic Analysis Report\nCase: M0L0CH  |  Date: 04/01/2024\nAnalyst: Dr. Min\n\nSUMMARY:\nDevice: Dell Latitude E6430  |  Storage: 500GB HDD\nOS: Windows 7 Professional  |  Last Boot: 03/18/2024 09:45\n\nFINDINGS:\n- Master boot record modified 3 months ago\n- System logs cleared on 03/17/2024\n- Recovered deleted files show suspicious activity\n- Evidence of remote access tools installed\n\nFILES OF INTEREST:\n- encrypted_vault.bin (512 MB, recovered)\n- system_backup.img (fragments)\n- Temp internet files referencing encrypted messaging\n\nRECOMMENDATIONS:\nPriority decryption of vault files.\n\nDr. Min\nSenior Forensic Analyst`,
  },
  {
    id: '3',
    from: 'khai.nguyen@investigation.local',
    to: 'forensic.lab@police.vn',
    subject: 'RE: Forensic Analysis Report',
    timestamp: '04/01/2024 11:22',
    isRead: true,
    folder: 'sent',
    body: `Dr. Min,\n\nPlease prioritize:\n1. Decryption of encrypted_vault.bin\n2. Recovery of deleted system logs\n3. Analysis of temp internet files for URLs\n4. Check for rootkit or malware\n\nTime is critical. The M0L0CH case has been cold for 3 years.\n\nRegards,\nCaptain Khai Nguyễn`,
  },
  {
    id: '4',
    from: 'unknown.sender.2024@protonmail.com',
    to: 'khai.nguyen@investigation.local',
    subject: '⚠ You should not have started this investigation',
    timestamp: '03/29/2024 23:47',
    isRead: false,
    folder: 'inbox',
    body: `Captain,\n\nIt's been a long time. 3 years is not long enough to forget — but perhaps long enough for you to convince yourself it was over.\n\nLet me remind you: Some investigations should remain closed.\n\nThe file is still waiting for you. The one you couldn't find before.\nThis new victim... is just the beginning.\n\nStop now while you can still choose to.\n\n– M`,
  },
];

/* =========================================================
   EMAIL CLIENT WINDOW
   ========================================================= */
export const EmailClientWindow: React.FC = () => {
  const [currentFolder, setCurrentFolder] = useState<EmailMessage['folder']>('inbox');
  const [selectedEmail, setSelectedEmail] = useState<EmailMessage | null>(null);
  const [isComposing, setIsComposing] = useState(false);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; email: EmailMessage } | null>(null);
  const dispatch = useDispatch();

  const folderEmails = EMAILS.filter((e) => e.folder === currentFolder);

  const handleTagEmail = (email: EmailMessage) => {
    const evidence: Evidence = {
      id: uuidv4(),
      type: email.from.includes('unknown') ? 'BEHAVIORAL' : 'CONTENT',
      title: `Email: ${email.subject}`,
      description: `From: ${email.from}\nSubject: ${email.subject}\n\n${email.body.substring(0, 200)}...`,
      source: `email://${email.from}/${email.timestamp}`,
      confidence: email.from.includes('unknown') ? 0.8 : 0.5,
      tags: ['email', email.folder],
      foundAt: Date.now(),
      linkedEvidenceIds: [],
      metadata: {
        from: email.from,
        to: email.to,
        subject: email.subject,
        timestamp: email.timestamp,
        folder: email.folder,
        isKeyEmail: email.subject.includes('M0L0CH') || email.from.includes('unknown'),
      },
    };

    dispatch(addEvidence(evidence));
    dispatch(incrementEvidenceCount());

    // Unknown senders reduce doubt, known senders increase doubt
    if (email.from.includes('unknown')) {
      dispatch(decreaseDoubt(2));
    } else {
      dispatch(increaseDoubt(1));
    }

    setContextMenu(null);
  };

  const folders: { id: EmailMessage['folder']; label: string; icon: string }[] = [
    { id: 'inbox',  label: 'Inbox',  icon: '📥' },
    { id: 'sent',   label: 'Sent',   icon: '📤' },
    { id: 'drafts', label: 'Drafts', icon: '📝' },
    { id: 'trash',  label: 'Trash',  icon: '🗑️' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#c0c0c0' }}>

      {/* ── Toolbar ─────────────────────────────────────── */}
      <div className="win98-toolbar">
        <button className="button-win btn-win-sm" id="btn-email-new" onClick={() => { setIsComposing(true); setSelectedEmail(null); }}>
          📨 New
        </button>
        <button className="button-win btn-win-sm" id="btn-email-reply">↩ Reply</button>
        <button className="button-win btn-win-sm" id="btn-email-forward">⏭ Forward</button>
        <div className="win98-toolbar-sep" />
        <button className="button-win btn-win-sm" id="btn-email-delete">🗑️ Delete</button>
        <button className="button-win btn-win-sm" id="btn-email-find">🔍 Find</button>
      </div>

      {/* ── Main Content ────────────────────────────────── */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden', gap: 2, padding: 2 }}>

        {/* Folder sidebar */}
        <div style={{ width: 140 }}>
          <div className="win98-panel-inset" style={{ height: '100%' }}>
            <div style={{ fontWeight: 'bold', fontSize: 11, padding: '4px 6px', borderBottom: '1px solid #808080' }}>
              Folders
            </div>
            {folders.map(({ id, label, icon }) => {
              const unread = EMAILS.filter((e) => e.folder === id && !e.isRead).length;
              const count  = EMAILS.filter((e) => e.folder === id).length;
              return (
                <div
                  key={id}
                  id={`email-folder-${id}`}
                  className={`email-folder-item${currentFolder === id ? ' active' : ''}`}
                  onClick={() => { setCurrentFolder(id); setSelectedEmail(null); setIsComposing(false); }}
                >
                  <span>{icon}</span>
                  <div>
                    <div style={{ fontWeight: currentFolder === id ? 'bold' : 'normal', fontSize: 11 }}>
                      {label} {unread > 0 && `(${unread})`}
                    </div>
                    <div style={{ fontSize: 10, opacity: 0.7 }}>{count} msgs</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Email list / compose / detail */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {isComposing ? (
            <ComposePane onClose={() => setIsComposing(false)} />
          ) : selectedEmail ? (
            <EmailDetail email={selectedEmail} onBack={() => setSelectedEmail(null)} />
          ) : (
            <EmailListPane
              emails={folderEmails}
              selectedEmail={selectedEmail}
              onSelect={setSelectedEmail}
              onContextMenu={(x, y, email) => setContextMenu({ x, y, email })}
            />
          )}
        </div>
      </div>

      {/* ── Status Bar ──────────────────────────────────── */}
      <div className="win98-statusbar">
        <div className="win98-statusbar-field">
          {folderEmails.filter((e) => !e.isRead).length} unread, {folderEmails.length} total
        </div>
        <div className="win98-statusbar-field" style={{ maxWidth: 100 }}>
          Outlook Express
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
              onClick={() => handleTagEmail(contextMenu.email)}
              style={{
                padding: '4px 8px',
                cursor: 'pointer',
                userSelect: 'none',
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

/* =========================================================
   EMAIL LIST PANE
   ========================================================= */
const EmailListPane: React.FC<{
  emails: EmailMessage[];
  selectedEmail: EmailMessage | null;
  onSelect: (email: EmailMessage) => void;
  onContextMenu: (x: number, y: number, email: EmailMessage) => void;
}> = ({ emails, selectedEmail, onSelect, onContextMenu }) => (
  <div className="win98-panel-inset" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
    {/* Header row */}
    <div
      className="listview-header"
      style={{ gridTemplateColumns: '22px 1fr 220px 110px' }}
    >
      <div className="listview-header-cell">!</div>
      <div className="listview-header-cell" id="lv-email-from">From</div>
      <div className="listview-header-cell" id="lv-email-subject">Subject</div>
      <div className="listview-header-cell" id="lv-email-date">Date</div>
    </div>

    <div style={{ flex: 1, overflowY: 'auto' }}>
      {emails.length === 0 && (
        <div style={{ padding: 12, fontSize: 11, color: '#808080', textAlign: 'center' }}>
          No messages in this folder.
        </div>
      )}
      {emails.map((email) => (
        <div
          key={email.id}
          id={`email-row-${email.id}`}
          className={`email-list-row${selectedEmail?.id === email.id ? ' selected' : ''}${!email.isRead ? ' unread' : ''}`}
          style={{ gridTemplateColumns: '22px 1fr 220px 110px' }}
          onClick={() => onSelect(email)}
          onContextMenu={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onContextMenu(e.clientX, e.clientY, email);
          }}
        >
          <div className="listview-cell" style={{ textAlign: 'center' }}>
            {!email.isRead ? '✉' : ''}
          </div>
          <div className="listview-cell">{email.from}</div>
          <div className="listview-cell">{email.subject}</div>
          <div className="listview-cell" style={{ fontSize: 10 }}>{email.timestamp}</div>
        </div>
      ))}
    </div>
  </div>
);

/* =========================================================
   EMAIL DETAIL
   ========================================================= */
const EmailDetail: React.FC<{ email: EmailMessage; onBack: () => void }> = ({
  email, onBack,
}) => (
  <div className="win98-panel-inset" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
    {/* Header */}
    <div style={{ background: '#c0c0c0', padding: '6px 8px', borderBottom: '1px solid #808080' }}>
      <div style={{ marginBottom: 3, fontSize: 11 }}>
        <strong>From:</strong> {email.from}
      </div>
      <div style={{ marginBottom: 3, fontSize: 11 }}>
        <strong>To:</strong> {email.to}
      </div>
      <div style={{ marginBottom: 3, fontSize: 11 }}>
        <strong>Subject:</strong> {email.subject}
      </div>
      <div style={{ fontSize: 10, color: '#444' }}>
        <strong>Date:</strong> {email.timestamp}
      </div>
    </div>

    {/* Body */}
    <div
      id={`email-body-${email.id}`}
      style={{
        flex: 1,
        overflow: 'auto',
        padding: 10,
        fontSize: 11,
        fontFamily: '"Courier New", Courier, monospace',
        lineHeight: 1.5,
        whiteSpace: 'pre-wrap',
        wordWrap: 'break-word',
        background: '#ffffff',
        borderTop: '1px solid #e0e0e0',
      }}
    >
      {email.body}
    </div>

    {/* Back button */}
    <div style={{ padding: '4px 6px', borderTop: '1px solid #dfdfdf', background: '#c0c0c0' }}>
      <button className="button-win btn-win-sm" onClick={onBack}>
        ◀ Back to list
      </button>
    </div>
  </div>
);

/* =========================================================
   COMPOSE PANE
   ========================================================= */
const ComposePane: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [to,      setTo]      = useState('');
  const [subject, setSubject] = useState('');
  const [body,    setBody]    = useState('');

  return (
    <div className="win98-panel-inset" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6, padding: 10, background: '#c0c0c0' }}>
        <div>
          <label style={{ fontSize: 11, fontWeight: 'bold', display: 'block', marginBottom: 2 }}>To:</label>
          <input
            id="compose-to"
            className="input-win"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            placeholder="recipient@example.com"
          />
        </div>
        <div>
          <label style={{ fontSize: 11, fontWeight: 'bold', display: 'block', marginBottom: 2 }}>Subject:</label>
          <input
            id="compose-subject"
            className="input-win"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Subject line"
          />
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <label style={{ fontSize: 11, fontWeight: 'bold', display: 'block', marginBottom: 2 }}>Message:</label>
          <textarea
            id="compose-body"
            className="input-win"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            style={{ flex: 1, resize: 'none', fontFamily: '"Courier New", monospace' }}
          />
        </div>
        <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
          <button className="button-win" id="btn-compose-send">📨 Send</button>
          <button className="button-win" id="btn-compose-cancel" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
};
