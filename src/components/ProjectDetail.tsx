import { useState, type FormEvent, type KeyboardEvent } from 'react';
import type { Actions } from '../useAppData';
import type { AppData, Project } from '../types';
import { formatHours, newId, toDateInput, totalHours } from '../utils';
import LinksSection from './LinksSection';
import SprintCard from './SprintCard';
import SprintFields, { validSprint } from './SprintFields';
import TaskRow from './TaskRow';

interface Props {
  project: Project;
  data: AppData;
  actions: Actions;
  onBack: () => void;
}

/** One project: its details and the sprints inside it. */
export default function ProjectDetail({ project, data, actions, onBack }: Props) {
  const sprints = data.sprints.filter((s) => s.projectId === project.id);
  const entries = data.entries.filter((e) => e.projectId === project.id);
  const [editing, setEditing] = useState(false);
  const [edit, setEdit] = useState({ name: project.name, description: project.description });

  const today = new Date();
  const twoWeeks = new Date(today.getTime() + 13 * 86_400_000);
  const blank = (n: number) => ({ name: `Sprint ${n}`, startDate: toDateInput(today), endDate: toDateInput(twoWeeks), goal: '' });
  const [form, setForm] = useState(blank(sprints.length + 1));
  // Tasks to create along with the new sprint.
  const [newTasks, setNewTasks] = useState<{ id: string; title: string }[]>([]);
  const [taskDraft, setTaskDraft] = useState('');

  function addDraftTask() {
    const title = taskDraft.trim();
    if (!title) return;
    setNewTasks([...newTasks, { id: newId(), title }]);
    setTaskDraft('');
  }

  // Enter in the task box adds the task instead of submitting the whole sprint.
  function onTaskKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault();
      addDraftTask();
    }
  }

  // Include a task that was typed but not added yet, so it isn't lost.
  const tasks = newTasks.map((t) => t.title);
  if (taskDraft.trim()) tasks.push(taskDraft.trim());

  function addSprint(e: FormEvent) {
    e.preventDefault();
    if (!validSprint(form)) return;
    actions.addSprint({ ...form, name: form.name.trim(), goal: form.goal.trim(), projectId: project.id }, tasks);
    setForm(blank(sprints.length + 2));
    setNewTasks([]);
    setTaskDraft('');
  }

  function saveEdit(e: FormEvent) {
    e.preventDefault();
    if (!edit.name.trim()) return;
    actions.updateProject(project.id, { name: edit.name.trim(), description: edit.description.trim() });
    setEditing(false);
  }

  function remove() {
    const msg = `Delete "${project.name}" and its ${sprints.length} sprint(s)? Logged hours are kept but unlinked.`;
    if (confirm(msg)) {
      actions.deleteProject(project.id);
      onBack();
    }
  }

  return (
    <section className="project-detail">
      <button className="secondary back" onClick={onBack}>
        ‹ All projects
      </button>

      <div className="card page-head">
        {editing ? (
          <form onSubmit={saveEdit} className="stack">
            <input value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} aria-label="Project name" required />
            <input placeholder="Description" value={edit.description} onChange={(e) => setEdit({ ...edit, description: e.target.value })} />
            <div className="row">
              <button type="submit">Save</button>
              <button type="button" className="secondary" onClick={() => setEditing(false)}>
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="row spread">
              <h2>{project.name}</h2>
              <div>
                <button className="icon" onClick={() => setEditing(true)}>
                  Edit
                </button>
                <button className="icon" aria-label="Delete project" onClick={remove}>
                  ✕
                </button>
              </div>
            </div>
            {project.description && <p className="muted">{project.description}</p>}
            <div className="muted small">
              {formatHours(totalHours(entries))} logged · {sprints.length} sprint{sprints.length === 1 ? '' : 's'}
            </div>
          </>
        )}
      </div>

      {/* Sprints on the left, links on the right (stacked on narrow screens). */}
      <div className="columns">
        <div className="column">
          <div className="row spread column-head">
            <h2 className="column-title">Sprints</h2>
          </div>
          <details className="card" open={sprints.length === 0}>
            <summary>New sprint</summary>
            <form onSubmit={addSprint} className="stack">
              <SprintFields value={form} onChange={setForm} />

              <div className="muted small">Tasks (optional)</div>
              {newTasks.length > 0 && (
                <ul className="list">
                  {newTasks.map((t) => (
                    <TaskRow
                      key={t.id}
                      title={t.title}
                      onRename={(title) => setNewTasks(newTasks.map((old) => (old.id === t.id ? { ...old, title } : old)))}
                      onDelete={() => setNewTasks(newTasks.filter((old) => old.id !== t.id))}
                    />
                  ))}
                </ul>
              )}
              <div className="row">
                <input placeholder="Add a task" value={taskDraft} onChange={(e) => setTaskDraft(e.target.value)} onKeyDown={onTaskKey} aria-label="New sprint task" />
                <button type="button" className="secondary" onClick={addDraftTask}>
                  Add
                </button>
              </div>

              <button type="submit" disabled={!validSprint(form)}>
                Create sprint{tasks.length > 0 && ` with ${tasks.length} task${tasks.length === 1 ? '' : 's'}`}
              </button>
            </form>
          </details>

          {sprints.length === 0 && <p className="muted center">No sprints in this project yet.</p>}

          {[...sprints].reverse().map((s) => (
            <SprintCard key={s.id} sprint={s} hours={totalHours(data.entries.filter((e) => e.sprintId === s.id))} actions={actions} />
          ))}
        </div>

        <div className="column">
          <LinksSection project={project} data={data} actions={actions} />
        </div>
      </div>
    </section>
  );
}

