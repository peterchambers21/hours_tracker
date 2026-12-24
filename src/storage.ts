import { emptyData, type AppData, type Sprint, type TimeEntry } from './types';
import { newId } from './utils';

const KEY = 'hours-tracker:data';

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

/** Downloads all data as a JSON file so it can be backed up or moved to another device. */
export function exportData(data: AppData): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `hours-tracker-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
