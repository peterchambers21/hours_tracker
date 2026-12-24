# Hours Tracker

A small, free, personal tracker for **projects**, their **sprints**, the **hours** you put in,
and your **progress**.
Built with TypeScript + React + Vite. It runs in any browser and can be installed on a
phone's home screen as an app (PWA). There is no server and no account: data is saved
in the browser's `localStorage` on each device.

## Run it

```powershell
npm install
```

```powershell
npm run dev
```

Then open http://localhost:5173.

| Script              | What it does                                                   |
| ------------------- | -------------------------------------------------------------- |
| `npm run dev`       | Dev server with hot reload                                     |
| `npm run dev:phone` | Same, but reachable from other devices on your Wi-Fi           |
| `npm run typecheck` | Type-check only                                                |
| `npm run build`     | Type-check and build the static site into `dist/`              |
| `npm run preview`   | Serve the built `dist/` (also reachable on your Wi-Fi)         |

## Use it on your phone

- **Quick test on the same Wi-Fi:** run `npm run dev:phone` and open the `Network:` URL it
  prints on your phone. (Windows may ask to allow Node through the firewall.)
- **Install as an app (recommended):** host the `dist/` folder for free on GitHub Pages,
  Netlify or Cloudflare Pages, open the URL on your phone and choose *Add to Home Screen*.
  Offline support and install need HTTPS, which those hosts provide.

Each device keeps its own data. Use **Data → Export JSON / Import JSON** to back up or move
data between devices.

## Project layout

```
src/
  types.ts          Data model (Project, Sprint, Task, TimeEntry, Link, AppData)
  storage.ts        localStorage load/save, JSON import/export, version migrations,
                    backup date, persistent-storage request
  useBackup.ts      Backup status + reminder logic
  useAppData.ts     React hook holding all state + actions (add/delete/etc.)
  utils.ts          Time math and formatting helpers
  links.ts          Link URL checks and site labels (GitHub, Google Doc, ...)
  App.tsx           Tab layout
  components/
    HoursView.tsx     Timer (with forgotten-timer check), time log with editing
    EntryForm.tsx     Add/edit one time entry (date, start/end time, project/sprint)
    ProjectsView.tsx         Project list, create projects
    ProjectDetail.tsx        One project: edit/delete it, New sprint form, its sprints
    LinksSection.tsx         A project's links: add, edit, delete
    SprintCard.tsx           A saved sprint: edit/delete it, its tasks
    SprintFields.tsx         Name/date/goal inputs shared by New and Edit sprint
    TaskRow.tsx              One task with Edit and delete
    ProjectSprintPicker.tsx  Project + sprint dropdowns used when logging time
    ProgressView.tsx         Totals, hours-per-week chart, by project / by sprint
    DataView.tsx      Backup, restore, reset
  styles.css        All styling (light + dark mode)
public/
  manifest.webmanifest, icon.svg, sw.js   PWA install + offline support
```

## Ideas for next steps

- Categories or tags on entries (research, coding, meetings, writing)
- Weekly hour goal and a streak counter
- Export to CSV for reports to your advisor
- Sync between devices and sharing a project with others (e.g. Supabase or Firebase
  free tier) instead of manual export. Links are web-only (no local file paths) so they
  already work for everyone a file is shared with.
- Wrap it as a native app with Capacitor, or a desktop app with Tauri or Electron
- Add tests with Vitest

When you change the shape of `AppData`, bump `version` in `types.ts` and add a migration in
`storage.ts` so existing saved data still loads.
