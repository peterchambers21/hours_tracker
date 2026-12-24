import { useState, type FormEvent } from 'react';
import type { AppData, TimeEntry } from '../types';
import { formatDuration, fromDateTimeInputs, toDateInput, toTimeInput } from '../utils';
import ProjectSprintPicker, { defaultPick, type Pick } from './ProjectSprintPicker';

export type EntryValues = Omit<TimeEntry, 'id'>;

interface Props {
  data: AppData;
  /** The entry being edited; leave out to add a new one. */
  entry?: TimeEntry;
  submitLabel: string;
  onSubmit: (values: EntryValues) => void;
  onCancel?: () => void;
}

/** Start one hour before now, both rounded down to 15 minutes. */
function defaultTimes() {
  const end = new Date();
  end.setMinutes(Math.floor(end.getMinutes() / 15) * 15, 0, 0);
  const start = new Date(end.getTime() - 3_600_000);
  return { start, end };
}

/**
 * Date, start and end time, description, project and sprint for one time entry.
 * Used to add time after the fact and to edit an entry in the log. An end time
 * earlier than the start time means the work ran past midnight.
 */
export default function EntryForm({ data, entry, submitLabel, onSubmit, onCancel }: Props) {
  const running = entry !== undefined && entry.end === null;
  const initial = entry ? { start: new Date(entry.start), end: entry.end ? new Date(entry.end) : new Date() } : defaultTimes();

  const [form, setForm] = useState({
    description: entry?.description ?? '',
    date: toDateInput(initial.start),
    startTime: toTimeInput(initial.start),
    endTime: toTimeInput(initial.end),
  });
  const [pick, setPick] = useState<Pick>(() =>
    entry ? { projectId: entry.projectId ?? '', sprintId: entry.sprintId ?? '' } : defaultPick(data),
  );

  // Work out the real start and end, rolling the end into the next day if needed.
  const start = fromDateTimeInputs(form.date, form.startTime);
  let end = fromDateTimeInputs(form.date, form.endTime);
  const overnight = !running && end <= start;
  if (overnight) end = new Date(end.getTime() + 86_400_000);
  const valid = !isNaN(start.getTime()) && (running || !isNaN(end.getTime()));
  const startsInFuture = start.getTime() > Date.now();

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!valid || (running && startsInFuture)) return;
    onSubmit({
      description: form.description.trim(),
      start: start.toISOString(),
      end: running ? null : end.toISOString(),
      projectId: pick.projectId || null,
      sprintId: pick.sprintId || null,
    });
    if (!entry) setForm({ ...form, description: '' });
  }

  return (
    <form onSubmit={submit} className="stack entry-form">
      <input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} aria-label="Description" />
      <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} aria-label="Date" required />
      <div className="row">
        <input type="time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} aria-label="Start time" required />
        <span className="muted">to</span>
        {running ? (
          <span className="muted">now (running)</span>
        ) : (
          <input type="time" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} aria-label="End time" required />
        )}
      </div>
      {valid && !running && (
        <div className="muted small">
          {formatDuration(end.getTime() - start.getTime())}
          {overnight && ' · ends the next day'}
        </div>
      )}
      {running && startsInFuture && <div className="error small">A running timer can’t start in the future.</div>}
      <ProjectSprintPicker data={data} value={pick} onChange={setPick} />
      <div className="row">
        <button type="submit" disabled={!valid || (running && startsInFuture)}>
          {submitLabel}
        </button>
        {onCancel && (
          <button type="button" className="secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
