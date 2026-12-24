import type { ChangeEvent } from 'react';
import type { Actions } from '../useAppData';
import { emptyData, type AppData } from '../types';
import { parseData } from '../storage';
import { daysAgo, type Backup } from '../useBackup';

interface Props {
  data: AppData;
  actions: Actions;
  backup: Backup;
}

export default function DataView({ data, actions, backup }: Props) {
  async function importFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const next = parseData(await file.text());
      if (confirm('Replace all current data with this backup?')) actions.replaceAll(next);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Could not read that file');
    }
  }

  const count = (n: number, one: string, many = one + 's') => `${n} ${n === 1 ? one : many}`;

  return (
    <section>
      {/* Top: what is stored, and where. */}
      <div className="card page-head">
        <h2>Your data</h2>
        <p className="muted">
          Everything is stored only in this browser on this device. Export a backup regularly, and import it to move your data
          to another device.
        </p>
        <ul className="status">
          <li className={backup.lastBackup ? 'ok' : 'warn'}>
            {backup.lastBackup ? `Last backup: ${daysAgo(backup.lastBackup)} (${backup.lastBackup.toLocaleDateString()})` : 'Not backed up yet'}
          </li>
          {backup.persisted !== null && (
            <li className={backup.persisted ? 'ok' : 'warn'}>
              {backup.persisted ? (
                'Protected: the browser won’t clear this data on its own'
              ) : (
                <>
                  Not protected: the browser may clear this data if space runs low or you don’t open the app for a while.
                  Installing it (Add to Home Screen) usually fixes this.{' '}
                  <button className="link-button" onClick={backup.requestProtection}>
                    Ask again
                  </button>
                </>
              )}
            </li>
          )}
        </ul>
        <div className="muted small">
          {count(data.projects.length, 'project')} · {count(data.sprints.length, 'sprint')} · {count(data.entries.length, 'time entry', 'time entries')} ·{' '}
          {count(data.links.length, 'link')}
        </div>
      </div>

      <div className="columns">
        {/* Left: save and restore. */}
        <div className="column">
          <div className="row spread column-head">
            <h2 className="column-title">Backup</h2>
          </div>
          <div className="card stack">
            <p className="muted small">Download everything as a JSON file.</p>
            <button onClick={backup.backupNow}>Export JSON</button>
            <p className="muted small">Restore from a backup file. This replaces what is here now.</p>
            <label className="button secondary">
              Import JSON
              <input type="file" accept="application/json,.json" onChange={importFile} hidden />
            </label>
          </div>
        </div>

        {/* Right: start over. */}
        <div className="column">
          <div className="row spread column-head">
            <h2 className="column-title">Reset</h2>
          </div>
          <div className="card stack">
            <p className="muted small">Delete all projects, sprints, hours and links from this device. Export a backup first if you might want them back.</p>
            <button className="danger" onClick={() => confirm('Delete ALL data? This cannot be undone.') && actions.replaceAll(emptyData)}>
              Delete all data
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
