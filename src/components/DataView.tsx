import type { ChangeEvent } from 'react';
import type { Actions } from '../useAppData';
import { emptyData, type AppData } from '../types';
import { exportData, parseData } from '../storage';

interface Props {
  data: AppData;
  actions: Actions;
}

export default function DataView({ data, actions }: Props) {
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

  return (
    <section>
      <div className="card stack">
        <h2>Backup</h2>
        <p className="muted">
          Data is stored only in this browser on this device. Export a backup regularly, and import it to move your data to
          another device.
        </p>
        <button onClick={() => exportData(data)}>Export JSON</button>
        <label className="button secondary">
          Import JSON
          <input type="file" accept="application/json,.json" onChange={importFile} hidden />
        </label>
      </div>

      <div className="card stack">
        <h2>Reset</h2>
        <button className="danger" onClick={() => confirm('Delete ALL entries and sprints? This cannot be undone.') && actions.replaceAll(emptyData)}>
          Delete all data
        </button>
      </div>
    </section>
  );
}
