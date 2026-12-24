import { useEffect, useState, type FormEvent } from 'react';
import type { Actions } from '../useAppData';
import type { AppData } from '../types';
import { entryMs, formatClock, formatDuration, formatHours, startOfWeek, toDateInput, totalHours } from '../utils';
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

  // Totals for the summary at the top.
  const todayStart = new Date(now).setHours(0, 0, 0, 0);
  const weekStart = startOfWeek(new Date(now)).getTime();
  const since = (t: number) => totalHours(data.entries.filter((e) => Date.parse(e.start) >= t), now);

  return (
    <section>
      {/* Top: the timer, plus today's and this week's totals. */}
      <div className="card page-head">
        <div className="row spread">
          <h2>Timer</h2>
          <span className="muted small">
            Today {formatHours(since(todayStart))} · This week {formatHours(since(weekStart))}
          </span>
        </div>
        {running ? (
          <div className="timer">
            <div className="clock">{formatClock(entryMs(running, now))}</div>
            <div className="muted">
              {running.description || 'Working…'}
              {linkLabel(running.projectId, running.sprintId) && ` · ${linkLabel(running.projectId, running.sprintId)}`}
            </div>
            <button className="danger" onClick={actions.stopTimer}>
              Stop
            </button>
          </div>
        ) : (
          <form onSubmit={start} className="stack timer-form">
            <input placeholder="What are you working on?" value={description} onChange={(e) => setDescription(e.target.value)} />
            <ProjectSprintPicker data={data} value={pick} onChange={setPick} />
            <button type="submit">Start</button>
          </form>
        )}
      </div>

      <div className="columns">
        {/* Left: everything logged so far. */}
        <div className="column">
          <div className="row spread column-head">
            <h2 className="column-title">Log</h2>
          </div>
          <div className="card">
            {data.entries.length === 0 && <p className="muted">No time logged yet. Start the timer or add time manually.</p>}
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
        </div>

        {/* Right: log time after the fact. */}
        <div className="column">
          <div className="row spread column-head">
            <h2 className="column-title">Add time manually</h2>
          </div>
          <div className="card">
            <form onSubmit={addManual} className="stack">
              <div className="row">
                <input type="date" value={manual.date} onChange={(e) => setManual({ ...manual, date: e.target.value })} aria-label="Date" required />
                <input type="number" min="0.25" step="0.25" value={manual.hours} onChange={(e) => setManual({ ...manual, hours: e.target.value })} aria-label="Hours" />
                <span className="muted">hours</span>
              </div>
              <input placeholder="Description" value={manual.description} onChange={(e) => setManual({ ...manual, description: e.target.value })} />
              <ProjectSprintPicker data={data} value={manualPick} onChange={setManualPick} />
              <button type="submit">Add</button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
