# Personal Diary App (`wrapped journal`)

A local-first personal diary web application built with React and Vite. Data is persisted securely and offline directly in the browser using IndexedDB (`JournalDB` via Dexie.js), with optional cloud backup and restore to Google Drive (`appDataFolder`).

## Features

- **Rich Text Diary Editor**: Built with Tiptap (`StarterKit`, `Image`, `Placeholder`), mood level selection, and automatic client-side image compression before saving.
- **Dashboard & Timeline**: View entries chronologically (`DiarySheet` paper-stack cards), open full entries in an animated `Popup` (`DiaryViewer`), edit, or delete entries.
- **Spotlight Search (`Ctrl+K`)**: Quickly search through diary entries from the Timeline.
- **Sidebar Analytics & Quarter Navigation**: Live clock and greeting, year/month/day progress bars, and a quarterly mood heatmap calendar with previous/next quarter navigation.
- **Journal Summary Export (`/summary`)**: Extract and compact diary entries within a date range into token-friendly plain text (`.txt` download or copy to clipboard) for external AI summarization (ChatGPT, Gemini, etc.).
- **Settings & Customization (`/settings`)**:
  - Light / Dark Mode (`zinc` theme).
  - Custom nickname, clock seconds toggle, and custom wallpaper stored in IndexedDB.
  - Local JSON export / import.
  - Google OAuth sign-in and backup / restore via Google Drive `appDataFolder`.

## Tech Stack

- **Core Framework**: React 19, Vite 8, React Router DOM v7
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`)
- **Fonts**: Google Sans & Source Serif 4
- **Icons**: Phosphor Icons (`@phosphor-icons/react`)
- **Rich Text Editor**: Tiptap (`@tiptap/react`, `@tiptap/starter-kit`, `@tiptap/extension-image`, `@tiptap/extension-placeholder`, `@tiptap/pm`)
- **Animation**: Motion (`motion`)
- **Local Database**: IndexedDB via Dexie.js (`dexie`, `dexie-react-hooks`)
- **Cloud Backup**: Google Identity Services & Google Drive REST API (`drive.appdata`)
- **Package Manager**: pnpm

## Routes

- `/` — Dashboard (Sidebar + Timeline)
- `/write` — Create a new diary entry or edit an existing one (`?id=...`)
- `/summary` — Extract diary entries by date range
- `/settings` — Appearance, wallpaper, local export/import, and Google Drive backup

## Folder Structure

```
react_ck/
├── public/
├── src/
│   ├── components/
│   │   ├── editor/
│   │   │   ├── DiaryEditor.jsx
│   │   │   ├── DiaryViewer.jsx
│   │   │   └── Toolbar.jsx
│   │   ├── interface/
│   │   │   ├── Button.jsx
│   │   │   ├── DiarySheet.jsx
│   │   │   ├── Popup.jsx
│   │   │   ├── Toggle.jsx
│   │   │   └── WallpaperBackground.jsx
│   │   └── section/
│   │       ├── Sidebar.jsx
│   │       └── Timeline.jsx
│   ├── constants/
│   │   ├── appearance.js
│   │   └── moodLevels.js
│   ├── context/
│   │   └── SettingContext.jsx
│   ├── pages/
│   │   ├── dashboard.jsx
│   │   ├── settings.jsx
│   │   ├── summary.jsx
│   │   └── write.jsx
│   ├── services/
│   │   ├── diaryService.js
│   │   ├── googleAuthService.js
│   │   ├── googleDriveServices.js
│   │   └── wallpaperService.js
│   ├── utils/
│   │   ├── date.js
│   │   └── image.js
│   ├── temp/                # Dev utilities, seed scripts, and Playwright verification scripts
│   ├── App.css
│   ├── App.jsx
│   ├── db.js
│   └── main.jsx
├── index.html
├── package.json
├── pnpm-lock.yaml
└── vite.config.js
```

## Getting Started

1. Install dependencies:

```bash
pnpm install
```

2. (Optional) Configure Google Drive backup by adding a `.env` file at the project root:

```env
VITE_GOOGLE_CLIENT_ID=your_google_oauth_client_id
```

3. Start the local development server:

```bash
pnpm dev
```

4. Build for production:

```bash
pnpm build
```
