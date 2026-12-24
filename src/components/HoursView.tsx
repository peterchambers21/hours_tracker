import { useEffect, useState, type FormEvent } from 'react';
import type { Actions } from '../useAppData';
import type { AppData, TimeEntry } from '../types';
import { entryMs, formatClock, formatDuration, formatHours, fromDateTimeInputs, startOfWeek, toDateInput, toTimeInput, totalHours } from '../utils';
import EntryForm from './EntryForm';
import ProjectSprintPicker, { defaultPick } from './ProjectSprintPicker';

/** Ask "did you forget to stop it?" once the timer has run this long. */
const FORGOTTEN_TIMER_HOURS = 4;

interface Props {
  data: AppData;
  actions: Actions;
}

export default function HoursView({ data, actions }: Props) {
  const running = data.entries.find((e) => e.end === null);
  // Timer form
  const [description, setDescription] = useState('');
  const [pick, setPick] = useState(() => defaultPick(data));
  // Which log entry is open for editing, if any.
  const [editingId, setEditingId] = useState<string | null>(null);

  // Tick every second while the timer runs.
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [running]);

  function start(e: FormEvent) {
    e.preventDefault();
    actions.startTimer(description.trim(), pick.projectId || null, pick.sprintId || null);
    setDescription('');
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
            <ForgottenTimerCheck key={running.id} entry={running} now={now} actions={actions} />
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
              {data.entries.map((e) =>
                e.id === editingId ? (
                  <li key={e.id}>
                    <EntryForm
                      data={data}
                      entry={e}
                      submitLabel="Save"
                      onCancel={() => setEditingId(null)}
                      onSubmit={(values) => {
                        actions.updateEntry(e.id, values);
                        setEditingId(null);
                      }}
                    />
                  </li>
                ) : (
                  <li key={e.id}>
                    <div>
                      <strong>{e.description || 'Untitled'}</strong>
                      <div className="muted small">
                        {timeRange(e)}
                        {linkLabel(e.projectId, e.sprintId) && ` · ${linkLabel(e.projectId, e.sprintId)}`}
                      </div>
                    </div>
                    <span>{e.end ? formatDuration(entryMs(e)) : 'running'}</span>
                    <button className="icon" aria-label="Edit entry" onClick={() => setEditingId(e.id)}>
                      Edit
                    </button>
                    <button className="icon" aria-label="Delete entry" onClick={() => confirm('Delete this entry?') && actions.deleteEntry(e.id)}>
                      ✕
                    </button>
                  </li>
                ),
              )}
            </ul>
          </div>
        </div>

        {/* Right: log time after the fact. */}
        <div className="column">
          <div className="row spread column-head">
            <h2 className="column-title">Add time manually</h2>
          </div>
          <div className="card">
            <EntryForm data={data} submitLabel="Add" onSubmit={actions.addEntry} />
          </div>
        </div>
      </div>
    </section>
  );
}

/** "12/23/2026, 2:00 PM – 5:00 PM" */
function timeRange(e: TimeEntry): string {
  const start = new Date(e.start);
  const time = (d: Date) => d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  return `${start.toLocaleDateString()}, ${time(start)} – ${e.end ? time(new Date(e.end)) : 'now'}`;
}

/**
 * Shown under a timer that has run for hours: offers to keep going or to set
 * the time work actually stopped, so a forgotten timer doesn't log a whole night.
 */
function ForgottenTimerCheck({ entry, now, actions }: { entry: TimeEntry; now: number; actions: Actions }) {
  const startMs = Date.parse(entry.start);
  // "Still working" hides the question for another FORGOTTEN_TIMER_HOURS.
  const [askAfter, setAskAfter] = useState(startMs + FORGOTTEN_TIMER_HOURS * 3_600_000);
  const [choosing, setChoosing] = useState(false);
  const suggested = new Date(Math.min(startMs + 3_600_000, now));
  const [stop, setStop] = useState({ date: toDateInput(suggested), time: toTimeInput(suggested) });

  if (now < askAfter) return null;

  const stopAt = fromDateTimeInputs(stop.date, stop.time);
  const valid = stopAt.getTime() > startMs && stopAt.getTime() <= now;

  function save(e: FormEvent) {
    e.preventDefault();
    if (valid) actions.updateEntry(entry.id, { end: stopAt.toISOString() });
  }

  return (
    <div className="banner-inline">
      <strong>This timer has been running for {formatDuration(now - startMs)}. Did you forget to stop it?</strong>
      {choosing ? (
        <form onSubmit={save} className="stack">
          <span className="muted small">When did you stop working?</span>
          <div className="row">
            <input type="date" value={stop.date} onChange={(e) => setStop({ ...stop, date: e.target.value })} aria-label="Stop date" />
            <input type="time" value={stop.time} onChange={(e) => setStop({ ...stop, time: e.target.value })} aria-label="Stop time" />
          </div>
          {!valid && <div className="error small">Pick a time after the timer started and not in the future.</div>}
          <div className="row">
            <button type="submit" disabled={!valid}>
              Stop at this time
            </button>
            <button type="button" className="secondary" onClick={() => setChoosing(false)}>
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="row">
          <button onClick={() => setChoosing(true)}>Set when I stopped</button>
          <button className="secondary" onClick={() => setAskAfter(now + FORGOTTEN_TIMER_HOURS * 3_600_000)}>
            Still working
          </button>
        </div>
      )}
    </div>
  );
}
