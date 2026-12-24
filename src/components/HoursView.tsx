import { useEffect, useState, type FormEvent } from 'react';
import type { Actions } from '../useAppData';
import type { AppData } from '../types';
import { entryMs, formatClock, formatDuration, toDateInput } from '../utils';
import ProjectSprintPicker, { defaultPick } from './ProjectSprintPicker';

interface Props {
  data: AppData;
  actions: Actions;
}

export default function HoursView({ data, actions }: Props) {
  const running = data.entries.find((e) => e.end === null);
  // Timer form
  const [description, setDescription] = useState('');
  const [pick, setPick] = useState(() => defaultPick(data));

  // Tick every second while the timer runs.
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [running]);

  // Manual entry form
  const [manual, setManual] = useState({ date: toDateInput(new Date()), hours: '1', description: '' });
  const [manualPick, setManualPick] = useState(() => defaultPick(data));

  function start(e: FormEvent) {
    e.preventDefault();
    actions.startTimer(description.trim(), pick.projectId || null, pick.sprintId || null);
    setDescription('');
  }

  function addManual(e: FormEvent) {
    e.preventDefault();
    const hours = Number(manual.hours);
    if (!(hours > 0)) return;
    const start = new Date(`${manual.date}T09:00`);
    const end = new Date(start.getTime() + hours * 3_600_000);
    actions.addEntry({
      start: start.toISOString(),
      end: end.toISOString(),
      description: manual.description.trim(),
      projectId: manualPick.projectId || null,
      sprintId: manualPick.sprintId || null,
    });
    setManual({ ...manual, description: '' });
  }

  /** "Project · Sprint" label for an entry. */
  const linkLabel = (projectId: string | null, sprintId: string | null) =>
    [data.projects.find((p) => p.id === projectId)?.name, data.sprints.find((s) => s.id === sprintId)?.name]
      .filter(Boolean)
      .join(' · ');

  return (
    <section>
      <div className="card">
        <h2>Timer</h2>
        {running ? (
          <div className="timer">
            <div className="clock">{formatClock(entryMs(running, now))}</div>
            <div className="muted">{running.description || 'Working…'}</div>
            <button className="danger" onClick={actions.stopTimer}>
              Stop
            </button>
          </div>
        ) : (
          <form onSubmit={start} className="stack">
            <input placeholder="What are you working on?" value={description} onChange={(e) => setDescription(e.target.value)} />
            <ProjectSprintPicker data={data} value={pick} onChange={setPick} />
            <button type="submit">Start</button>
          </form>
        )}
      </div>

      <details className="card">
        <summary>Add time manually</summary>
        <form onSubmit={addManual} className="stack">
          <div className="row">
            <input type="date" value={manual.date} onChange={(e) => setManual({ ...manual, date: e.target.value })} required />
            <input type="number" min="0.25" step="0.25" value={manual.hours} onChange={(e) => setManual({ ...manual, hours: e.target.value })} aria-label="Hours" />
            <span className="muted">hours</span>
          </div>
          <input placeholder="Description" value={manual.description} onChange={(e) => setManual({ ...manual, description: e.target.value })} />
          <ProjectSprintPicker data={data} value={manualPick} onChange={setManualPick} />
          <button type="submit">Add</button>
        </form>
      </details>

      <div className="card">
        <h2>Log</h2>
        {data.entries.length === 0 && <p className="muted">No time logged yet.</p>}
        <ul className="list">
          {data.entries.map((e) => (
            <li key={e.id}>
              <div>
                <strong>{e.description || 'Untitled'}</strong>
                <div className="muted small">
                  {new Date(e.start).toLocaleDateString()}
                  {linkLabel(e.projectId, e.sprintId) && ` · ${linkLabel(e.projectId, e.sprintId)}`}
                </div>
              </div>
              <span>{e.end ? formatDuration(entryMs(e)) : 'running'}</span>
              <button className="icon" aria-label="Delete entry" onClick={() => confirm('Delete this entry?') && actions.deleteEntry(e.id)}>
                ✕
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
