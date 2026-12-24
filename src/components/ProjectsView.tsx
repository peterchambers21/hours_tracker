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

  const activeSprints = data.sprints.filter((s) => isActive(s)).length;

  return (
    <section>
      {/* Top: overview of all projects. */}
      <div className="card page-head">
        <h2>Projects</h2>
        <div className="muted small">
          {data.projects.length} project{data.projects.length === 1 ? '' : 's'} · {formatHours(totalHours(data.entries.filter((e) => e.projectId)))} logged ·{' '}
          {activeSprints} sprint{activeSprints === 1 ? '' : 's'} running now
        </div>
      </div>

      <div className="columns">
        {/* Left: the projects; tap one to open it. */}
        <div className="column">
          <div className="row spread column-head">
            <h2 className="column-title">Your projects</h2>
          </div>
          {data.projects.length === 0 && (
            <div className="card">
              <p className="muted">No projects yet. Create one with the New project form, then add sprints to it.</p>
            </div>
          )}
          {data.projects.map((p) => (
            <ProjectCard key={p.id} project={p} data={data} onOpen={() => setOpenId(p.id)} />
          ))}
        </div>

        {/* Right: create a project. */}
        <div className="column">
          <div className="row spread column-head">
            <h2 className="column-title">New project</h2>
          </div>
          <div className="card">
            <form onSubmit={add} className="stack">
              <input placeholder="Project name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              <input placeholder="Description (optional)" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              <button type="submit">Create project</button>
            </form>
          </div>
        </div>
      </div>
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
