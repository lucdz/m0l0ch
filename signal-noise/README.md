# SIGNAL/NOISE — Phase 1 Implementation

Một trò chơi điều tra kinh dị tâm lý theo phong cách OS Simulator. Người chơi đóng vai Trung Úy Khai, một cảnh sát điều tra xử lý vụ án lạnh có liên quan đến kẻ giết người hàng loạt chưa bị bắt.

## Thiết lập & Chạy

### 1. Cài đặt Dependencies
```bash
npm install
```

### 2. Chạy Dev Server (Web)
```bash
npm run dev:web
```
Mở http://localhost:5174 hoặc cổng được gợi ý trong terminal.

### 3. Chạy Dev Electron + Vite
```bash
npm run dev
```
(Sẽ mở Electron window với hot reload)

### 4. Build cho Production
```bash
npm run build
```
Tạo binary Electron app trong thư mục `dist/`.

## Cấu trúc Project

```
src/
├── main/                    # Electron main process
├── renderer/                # React app (UI)
│   ├── components/
│   │   ├── OsShell/        # Windows 95 shell components
│   │   ├── GameUI/         # Evidence board, doubt meter
│   │   └── Phase1/         # Phase 1 case files
│   ├── hooks/              # useStorage, custom hooks
│   ├── store/              # Redux slices
│   ├── types/              # TypeScript types
│   ├── data/               # Game content (JSON)
│   ├── styles/             # Windows 95 CSS theming
│   ├── App.tsx
│   └── main.tsx
├── preload.ts              # Electron preload
└── vite.config.ts
```

## Tính Năng Phase 1

### ✅ Đã Implement
- **OS Shell**: Desktop giả lập Windows 95 với Taskbar, draggable windows
- **File Browser**: Duyệt cấu trúc file của laptop nạn nhân cũ
  - Right-click để tag evidence
  - File tree navigation
- **Evidence Board**: Bảng hiển thị evidence đã tag
  - Evidence cards theo loại (DIGITAL_TRACE, CONTENT, TEMPORAL, BEHAVIORAL)
  - Expand/collapse để xem chi tiết
- **Doubt Meter**: Thanh theo dõi lực tâm lý của Khai
  - Tăng khi tag evidence yếu/mâu thuẫn
  - Giảm khi link evidence chính xác
- **Redux State**: Quản lý evidence + game state
- **Storage**: IndexedDB (web) + Electron filesystem ready

### 🚀 Sắp Implement
1. **Cross-Reference System**: Kéo thả giữa evidence để liên kết
   - Force-directed graph visualization
   - Conflict detection
2. **Progression Gate**: Gating mechanism để unlock P1 ending
   - Minimum 8 evidence required
   - Certain cross-refs must be made
3. **Phase 1 Ending**: Narrative trigger khi đủ điều kiện
   - Display ending message
   - Option to proceed to P2

## Game Mechanics

### Evidence Tagging
1. Mở "Case Files" window
2. Right-click trên file
3. Chọn "Tag as Evidence"
4. Evidence xuất hiện trong Evidence Board

### Doubt Meter Logic
- Starts: 50%
- Low confidence evidence (+3%) → Rơi vào bẫy M0L0CH
- Linked evidence (-5%) → Đúng hướng điều tra
- Affects ending: Ending A (mặc định), B (xấu = doubt > 75%), C (ẩn = logical path)

### Cross-Reference (Planned)
- Drag evidence card từ Evidence Board đến evidence khác
- System gợi ý liên kết dựa trên keywords (email, dates, names)
- Hiển thị strength (0-1 confidence)
- Conflict indicator nếu mâu thuẫn

## Phase 1 Evidence

10 evidence chính để tìm:
1. **Work Notes** — Lore setup
2. **Personal Diary** ⭐ — "Being watched", M0L0CH contact
3. **Bank Statements** — Financial pressure
4. **Inbox Archive** ⭐ — Metadata anomalies
5. **Sent Folder** — Security research
6. **Suspicious Email** ⭐ — **"Stop digging..."** direct threat
7. **Unknown EXE** ⭐ — Keylogger installer
8. **Encrypted File** — Mystery element
9. **System Logs** ⭐ — Brute force login pattern (2:34, 2:35, 2:36, success 2:37)
10. **File Fragment** — Recovered deletion

⭐ = Key evidence for ending

## Tiếp Theo (Phase 2+)

- P2: Thiết bị nạn nhân mới (collaborative editing, version conflicts, activity log manipulation)
- P3: Điện thoại nhân chứng (disappearance event)
- P4: Mirror (M0L0CH's machine send to Khai)
- Side Cases: SC-01 to SC-05 (Git analysis, startup deletion, encrypted diary, forum thread, copycat)

## Debug Tips

- **Redux DevTools**: Chrome extension để inspect store
- **Vite HMR**: Edits react thay file tự refresh
- **console.log()**: Debug statements in components
- **Electron DevTools**: `mainWindow.webContents.openDevTools()` (đã enable ở dev mode)

## Notes

- Windows 95 theme: Pure CSS, no Tailwind
- TypeScript strict mode ON
- All imports use `@/` baseUrl alias
- Evidence system extensible cho Phase 2-4
