import type { AppData } from '../types';
import { activeSprint } from '../utils';

/** '' means "none" for either field. */
export interface Pick {
  projectId: string;
  sprintId: string;
}

/** Sensible default: the sprint running today (and its project), else the only project. */
export function defaultPick(data: AppData): Pick {
  const current = activeSprint(data.sprints);
  if (current) return { projectId: current.projectId, sprintId: current.id };
  return { projectId: data.projects.length === 1 ? data.projects[0].id : '', sprintId: '' };
}

interface Props {
  data: AppData;
  value: Pick;
  onChange: (value: Pick) => void;
}

/** Two selects: a project, then one of that project's sprints. */
export default function ProjectSprintPicker({ data, value, onChange }: Props) {
  const sprints = data.sprints.filter((s) => s.projectId === value.projectId);

  function pickProject(projectId: string) {
    const current = activeSprint(data.sprints.filter((s) => s.projectId === projectId));
    onChange({ projectId, sprintId: current?.id ?? '' });
  }

  return (
    <div className="row">
      <select value={value.projectId} onChange={(e) => pickProject(e.target.value)} aria-label="Project">
        <option value="">No project</option>
        {data.projects.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>
      <select value={value.sprintId} onChange={(e) => onChange({ ...value, sprintId: e.target.value })} aria-label="Sprint" disabled={!value.projectId}>
        <option value="">No sprint</option>
        {sprints.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </select>
    </div>
  );
}
