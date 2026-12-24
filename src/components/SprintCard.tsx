import { useState, type FormEvent } from 'react';
import type { Actions } from '../useAppData';
import type { Sprint } from '../types';
import { formatHours } from '../utils';
import SprintFields, { validSprint, type SprintFieldValues } from './SprintFields';
import TaskRow from './TaskRow';

interface Props {
  sprint: Sprint;
  hours: number;
  actions: Actions;
}

/** A saved sprint: its details (editable), progress and tasks. */
export default function SprintCard({ sprint, hours, actions }: Props) {
  const [taskTitle, setTaskTitle] = useState('');
  const [editing, setEditing] = useState(false);
  const [edit, setEdit] = useState<SprintFieldValues>(sprint);
  const done = sprint.tasks.filter((t) => t.done).length;
  const pct = sprint.tasks.length ? Math.round((done / sprint.tasks.length) * 100) : 0;

  function addTask(e: FormEvent) {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    actions.addTask(sprint.id, taskTitle.trim());
    setTaskTitle('');
  }

  function startEdit() {
    setEdit({ name: sprint.name, startDate: sprint.startDate, endDate: sprint.endDate, goal: sprint.goal });
    setEditing(true);
  }

  function saveEdit(e: FormEvent) {
    e.preventDefault();
    if (!validSprint(edit)) return;
    actions.updateSprint(sprint.id, { ...edit, name: edit.name.trim(), goal: edit.goal.trim() });
    setEditing(false);
  }

  return (
    <div className="card">
      {editing ? (
        <form onSubmit={saveEdit} className="stack">
          <SprintFields value={edit} onChange={setEdit} />
          <div className="row">
            <button type="submit" disabled={!validSprint(edit)}>
              Save
            </button>
            <button type="button" className="secondary" onClick={() => setEditing(false)}>
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          <div className="row spread">
            <h2>{sprint.name}</h2>
            <div>
              <button className="icon" aria-label={`Edit ${sprint.name}`} onClick={startEdit}>
                Edit
              </button>
              <button className="icon" aria-label="Delete sprint" onClick={() => confirm(`Delete ${sprint.name}? Logged hours are kept.`) && actions.deleteSprint(sprint.id)}>
                ✕
              </button>
            </div>
          </div>
          <div className="muted small">
            {sprint.startDate} → {sprint.endDate} · {formatHours(hours)} logged · {done}/{sprint.tasks.length} tasks
          </div>
          {sprint.goal && <p>{sprint.goal}</p>}
        </>
      )}
      <div className="bar">
        <div style={{ width: `${pct}%` }} />
      </div>

      <ul className="list">
        {sprint.tasks.map((t) => (
          <TaskRow
            key={t.id}
            title={t.title}
            done={t.done}
            onToggle={() => actions.toggleTask(sprint.id, t.id)}
            onRename={(title) => actions.renameTask(sprint.id, t.id, title)}
            onDelete={() => actions.deleteTask(sprint.id, t.id)}
          />
        ))}
      </ul>
      <form onSubmit={addTask} className="row">
        <input placeholder="Add a task" value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} />
        <button type="submit">Add</button>
      </form>
    </div>
  );
}
