import { useState, type KeyboardEvent } from 'react';

interface Props {
  title: string;
  /** Pass `done` and `onToggle` to show a checkbox (tasks of a saved sprint). */
  done?: boolean;
  onToggle?: () => void;
  onRename: (title: string) => void;
  onDelete: () => void;
}

/** One task in a list: shows its title, with Edit to change it in place and ✕ to remove it. */
export default function TaskRow({ title, done, onToggle, onRename, onDelete }: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(title);

  function startEdit() {
    setDraft(title);
    setEditing(true);
  }

  function save() {
    const next = draft.trim();
    if (next && next !== title) onRename(next);
    setEditing(false);
  }

  // Enter saves and Escape cancels. preventDefault stops Enter from also
  // submitting a surrounding form (like the New sprint form).
  function onKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault();
      save();
    } else if (e.key === 'Escape') {
      setEditing(false);
    }
  }

  if (editing) {
    return (
      <li>
        <input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={onKey} aria-label="Task title" autoFocus />
        <button type="button" onClick={save}>
          Save
        </button>
        <button type="button" className="icon" onClick={() => setEditing(false)}>
          Cancel
        </button>
      </li>
    );
  }

  return (
    <li>
      {onToggle ? (
        <label className={done ? 'done' : ''}>
          <input type="checkbox" checked={!!done} onChange={onToggle} /> {title}
        </label>
      ) : (
        <span>{title}</span>
      )}
      <button type="button" className="icon" aria-label={`Edit task ${title}`} onClick={startEdit}>
        Edit
      </button>
      <button type="button" className="icon" aria-label={`Delete task ${title}`} onClick={onDelete}>
        ✕
      </button>
    </li>
  );
}
