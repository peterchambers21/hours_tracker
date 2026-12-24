import { emptyData, type AppData, type Sprint, type TimeEntry } from './types';
import { newId } from './utils';

const KEY = 'hours-tracker:data';
/** When a backup was last exported on this device (kept apart from the data itself). */
const BACKUP_KEY = 'hours-tracker:lastBackup';

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? parseData(raw) : emptyData;
  } catch (err) {
    console.error('Could not read saved data, starting fresh', err);
    return emptyData;
  }
}

export function saveData(data: AppData): void {
  localStorage.setItem(KEY, JSON.stringify(data));
}

/**
 * Validates (lightly) and returns data from a JSON string, e.g. a backup file.
 * Older versions are upgraded to the current shape.
 */
export function parseData(json: string): AppData {
  let parsed = JSON.parse(json); // untyped until checked below
  if (parsed?.version === 1) parsed = migrateV1(parsed);
  if (parsed?.version === 2) parsed = migrateV2(parsed);
  if (
    parsed?.version !== 3 ||
    !Array.isArray(parsed.links) ||
    !Array.isArray(parsed.projects) ||
    !Array.isArray(parsed.entries) ||
    !Array.isArray(parsed.sprints)
  ) {
    throw new Error('Not a valid Hours Tracker backup');
  }
  return parsed as AppData;
}

type DataV2 = Omit<AppData, 'version' | 'links'> & { version: 2 };

/** v1 had no projects: put any existing sprints and hours into one default project. */
function migrateV1(v1: {
  entries: Omit<TimeEntry, 'projectId'>[];
  sprints: Omit<Sprint, 'projectId'>[];
}): DataV2 {
  if (v1.entries.length === 0 && v1.sprints.length === 0) return { version: 2, projects: [], entries: [], sprints: [] };
  const project = { id: newId(), name: 'Senior project', description: '' };
  return {
    version: 2,
    projects: [project],
    sprints: v1.sprints.map((s) => ({ ...s, projectId: project.id })),
    entries: v1.entries.map((e) => ({ ...e, projectId: project.id })),
  };
}

/** v2 had no links. */
function migrateV2(v2: DataV2): AppData {
  return { ...v2, version: 3, links: [] };
}

/** When a backup was last exported from this device, if ever. */
export function getLastBackup(): Date | null {
  const raw = localStorage.getItem(BACKUP_KEY);
  return raw ? new Date(raw) : null;
}

/**
 * Asks the browser not to clear this site's data when space runs low or the site goes
 * unused (Safari can delete it after about 7 days without a visit). Resolves to whether
 * the data is now protected. Browsers decide for themselves; installed apps are usually
 * approved, and Firefox may ask the user.
 */
export async function requestPersistentStorage(): Promise<boolean> {
  if (!navigator.storage?.persist) return false;
  if (await navigator.storage.persisted()) return true;
  return navigator.storage.persist();
}

/** Whether the browser has agreed to keep this site's data. */
export async function isStoragePersisted(): Promise<boolean> {
  return (await navigator.storage?.persisted?.()) ?? false;
}

/**
 * Downloads all data as a JSON file so it can be backed up or moved to another device,
 * and records when that happened. Returns the time of the backup.
 */
export function exportData(data: AppData): Date {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `hours-tracker-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  const now = new Date();
  localStorage.setItem(BACKUP_KEY, now.toISOString());
  return now;
}
