import { useState } from 'react';
import type { AppData } from '../types';
import { entryMs, formatHours, isActive, startOfWeek, totalHours } from '../utils';

const WEEKS_SHOWN = 8;

export default function ProgressView({ data }: { data: AppData }) {
  // '' = all projects
  const [projectId, setProjectId] = useState(data.projects.length === 1 ? data.projects[0].id : '');

  const entries = projectId ? data.entries.filter((e) => e.projectId === projectId) : data.entries;
  const sprints = projectId ? data.sprints.filter((s) => s.projectId === projectId) : data.sprints;
  const projectName = (id: string) => data.projects.find((p) => p.id === id)?.name ?? '';

  const now = Date.now();
  const thisWeekStart = startOfWeek(new Date(now)).getTime();
  const current = sprints.filter((s) => isActive(s));

  // Hours per week for the last N weeks (oldest first).
  const weeks = Array.from({ length: WEEKS_SHOWN }, (_, i) => {
    const start = thisWeekStart - (WEEKS_SHOWN - 1 - i) * 7 * 86_400_000;
    const end = start + 7 * 86_400_000;
    const ms = entries
      .filter((e) => {
        const t = Date.parse(e.start);
        return t >= start && t < end;
      })
      .reduce((sum, e) => sum + entryMs(e, now), 0);
    return { label: new Date(start).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }), hours: ms / 3_600_000 };
  });
  const maxWeek = Math.max(1, ...weeks.map((w) => w.hours));

  const allTasks = sprints.flatMap((s) => s.tasks);
  const doneTasks = allTasks.filter((t) => t.done).length;
  const unassigned = data.entries.filter((e) => !e.projectId);

  return (
    <section>
      {data.projects.length > 0 && (
        <select className="filter" value={projectId} onChange={(e) => setProjectId(e.target.value)} aria-label="Project filter">
          <option value="">All projects</option>
          {data.projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      )}

      <div className="stats">
        <Stat label="Total" value={formatHours(totalHours(entries, now))} />
        <Stat label="This week" value={formatHours(weeks[weeks.length - 1].hours)} />
        <Stat label="Tasks done" value={`${doneTasks}/${allTasks.length}`} />
      </div>

      {current.map((s) => (
        <div className="card" key={s.id}>
          <h2>
            Current sprint: {s.name}
            {!projectId && <span className="muted"> · {projectName(s.projectId)}</span>}
          </h2>
          <div className="muted small">Ends {s.endDate}</div>
          <p>
            {formatHours(totalHours(data.entries.filter((e) => e.sprintId === s.id), now))} logged ·{' '}
            {s.tasks.filter((t) => t.done).length}/{s.tasks.length} tasks done
          </p>
        </div>
      ))}

      <div className="card">
        <h2>Hours per week</h2>
        <div className="chart">
          {weeks.map((w) => (
            <div key={w.label} className="col" title={`${w.label}: ${formatHours(w.hours)}`}>
              <span className="small">{w.hours ? w.hours.toFixed(1) : ''}</span>
              <div className="fill" style={{ height: `${(w.hours / maxWeek) * 100}%` }} />
              <span className="small muted">{w.label}</span>
            </div>
          ))}
        </div>
      </div>

      {projectId ? (
        <div className="card">
          <h2>By sprint</h2>
          {sprints.length === 0 && <p className="muted">No sprints in this project yet.</p>}
          <ul className="list">
            {sprints.map((s) => (
              <li key={s.id}>
                <span>{s.name}</span>
                <span>{formatHours(totalHours(data.entries.filter((e) => e.sprintId === s.id), now))}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="card">
          <h2>By project</h2>
          {data.projects.length === 0 && <p className="muted">No projects yet.</p>}
          <ul className="list">
            {data.projects.map((p) => (
              <li key={p.id}>
                <span>{p.name}</span>
                <span>{formatHours(totalHours(data.entries.filter((e) => e.projectId === p.id), now))}</span>
              </li>
            ))}
            {unassigned.length > 0 && (
              <li>
                <span className="muted">No project</span>
                <span>{formatHours(totalHours(unassigned, now))}</span>
              </li>
            )}
          </ul>
        </div>
      )}
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card stat">
      <div className="value">{value}</div>
      <div className="muted small">{label}</div>
    </div>
  );
}
