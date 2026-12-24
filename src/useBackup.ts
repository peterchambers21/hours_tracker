import { useEffect, useState } from 'react';
import { exportData, getLastBackup, isStoragePersisted, requestPersistentStorage } from './storage';
import type { AppData } from './types';

/** Remind about backups once this many days have passed without one. */
export const BACKUP_REMINDER_DAYS = 7;

/** Backup and storage-protection status for this device. */
export function useBackup(data: AppData) {
  const [lastBackup, setLastBackup] = useState(getLastBackup);
  const [persisted, setPersisted] = useState<boolean | null>(null); // null = still checking

  useEffect(() => {
    isStoragePersisted().then(setPersisted, () => setPersisted(false));
  }, []);

  // Count days from the last backup or, if there never was one, from the oldest time entry.
  const oldestEntry = data.entries.reduce<string | null>((min, e) => (min === null || e.start < min ? e.start : min), null);
  const since = lastBackup ?? (oldestEntry ? new Date(oldestEntry) : null);
  const daysSince = since ? Math.floor((Date.now() - since.getTime()) / 86_400_000) : 0;

  return {
    lastBackup,
    /** Whether the browser has promised not to clear the data automatically. */
    persisted,
    daysSince,
    /** True when there is data worth saving and it hasn't been backed up recently. */
    due: data.entries.length > 0 && daysSince >= BACKUP_REMINDER_DAYS,
    backupNow: () => setLastBackup(exportData(data)),
    requestProtection: async () => setPersisted(await requestPersistentStorage()),
  };
}

export type Backup = ReturnType<typeof useBackup>;

/** "today", "yesterday" or "5 days ago". */
export function daysAgo(date: Date): string {
  const days = Math.floor((Date.now() - date.getTime()) / 86_400_000);
  return days <= 0 ? 'today' : days === 1 ? 'yesterday' : `${days} days ago`;
}
