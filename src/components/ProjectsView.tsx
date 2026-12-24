import { useState, type FormEvent } from 'react';
import type { Actions } from '../useAppData';
import type { AppData, Project } from '../types';
import { formatHours, isActive, totalHours } from '../utils';
import ProjectDetail from './ProjectDetail';

interface Props {
  data: AppData;
  actions: Actions;
}

/** List of projects; tapping one opens its sprints. */
export default function ProjectsView({ data, actions }: Props) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', description: '' });

  const open = data.projects.find((p) => p.id === openId);
  if (open) return <ProjectDetail project={open} data={data} actions={actions} onBack={() => setOpenId(null)} />;

  function add(e: FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return;
    const id = actions.addProject({ name: form.name.trim(), description: form.description.trim() });
    setForm({ name: '', description: '' });
    setOpenId(id);
  }

  return (
    <section>
      <details className="card" open={data.projects.length === 0}>
        <summary>New project</summary>
        <form onSubmit={add} className="stack">
          <input placeholder="Project name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <input placeholder="Description (optional)" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <button type="submit">Create project</button>
        </form>
      </details>

      {data.projects.length === 0 && <p className="muted center">No projects yet. Create one above, then add sprints to it.</p>}

      {data.projects.map((p) => (
        <ProjectCard key={p.id} project={p} data={data} onOpen={() => setOpenId(p.id)} />
      ))}
    </section>
  );
}

function ProjectCard({ project, data, onOpen }: { project: Project; data: AppData; onOpen: () => void }) {
  const sprints = data.sprints.filter((s) => s.projectId === project.id);
  const current = sprints.find((s) => isActive(s));
  const hours = totalHours(data.entries.filter((e) => e.projectId === project.id));

  return (
    <button className="card project-card" onClick={onOpen}>
      <div className="row spread">
        <h2>{project.name}</h2>
        <span className="muted">›</span>
      </div>
      {project.description && <div className="muted">{project.description}</div>}
      <div className="muted small">
        {formatHours(hours)} logged · {sprints.length} sprint{sprints.length === 1 ? '' : 's'}
        {current && ` · now in ${current.name}`}
      </div>
    </button>
  );
}
