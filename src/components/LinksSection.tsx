import { useState, type FormEvent } from 'react';
import type { Actions } from '../useAppData';
import type { AppData, Link, Project, Sprint } from '../types';
import { checkUrl, defaultTitle, siteLabel } from '../links';

interface Props {
  project: Project;
  data: AppData;
  actions: Actions;
}

/** A project's links: repo, docs, designs... each can also belong to one of its sprints. */
export default function LinksSection({ project, data, actions }: Props) {
  const links = data.links.filter((l) => l.projectId === project.id);
  const sprints = data.sprints.filter((s) => s.projectId === project.id);
  const [adding, setAdding] = useState(false);

  return (
    <>
      <div className="row spread column-head">
        <h2 className="column-title">Links / Files</h2>
        {!adding && (
          <button className="icon" onClick={() => setAdding(true)}>
            + Add link
          </button>
        )}
      </div>
      <div className="card">
        {adding && (
          <LinkForm
            sprints={sprints}
            submitLabel="Add link"
            onCancel={() => setAdding(false)}
            onSubmit={(values) => {
              actions.addLink({ ...values, projectId: project.id });
              setAdding(false);
            }}
          />
        )}

        {links.length === 0 && !adding && (
          <p className="muted small">Repo, proposal, designs, notes… add links to anything important for this project.</p>
        )}

        <ul className="list">
          {links.map((l) => (
            <LinkRow key={l.id} link={l} sprints={sprints} actions={actions} />
          ))}
        </ul>
      </div>
    </>
  );
}

function LinkRow({ link, sprints, actions }: { link: Link; sprints: Sprint[]; actions: Actions }) {
  const [editing, setEditing] = useState(false);
  const sprint = sprints.find((s) => s.id === link.sprintId);

  if (editing) {
    return (
      <li>
        <LinkForm
          initial={link}
          sprints={sprints}
          submitLabel="Save"
          onCancel={() => setEditing(false)}
          onSubmit={(values) => {
            actions.updateLink(link.id, values);
            setEditing(false);
          }}
        />
      </li>
    );
  }

  return (
    <li>
      <div className="link">
        <a href={link.url} target="_blank" rel="noopener noreferrer">
          {link.title}
        </a>
        <div className="small">
          <span className="badge">{siteLabel(link.url)}</span>
          {sprint && <span className="muted"> · {sprint.name}</span>}
        </div>
        {link.note && <div className="muted small">{link.note}</div>}
      </div>
      <button className="icon" aria-label={`Edit link ${link.title}`} onClick={() => setEditing(true)}>
        Edit
      </button>
      <button className="icon" aria-label={`Delete link ${link.title}`} onClick={() => confirm(`Remove the link "${link.title}"?`) && actions.deleteLink(link.id)}>
        ✕
      </button>
    </li>
  );
}

type LinkValues = Pick<Link, 'title' | 'url' | 'note' | 'sprintId'>;

interface FormProps {
  initial?: LinkValues;
  sprints: Sprint[];
  submitLabel: string;
  onSubmit: (values: LinkValues) => void;
  onCancel: () => void;
}

/** Add / edit form for one link. */
function LinkForm({ initial, sprints, submitLabel, onSubmit, onCancel }: FormProps) {
  const [form, setForm] = useState({
    title: initial?.title ?? '',
    url: initial?.url ?? '',
    note: initial?.note ?? '',
    sprintId: initial?.sprintId ?? '',
  });
  const [error, setError] = useState('');

  function submit(e: FormEvent) {
    e.preventDefault();
    const check = checkUrl(form.url);
    if (!check.ok) {
      setError(check.error);
      return;
    }
    onSubmit({
      title: form.title.trim() || defaultTitle(check.url),
      url: check.url,
      note: form.note.trim(),
      sprintId: form.sprintId || null,
    });
  }

  return (
    <form onSubmit={submit} className="stack link-form">
      <input
        placeholder="Link, e.g. github.com/you/repo"
        value={form.url}
        onChange={(e) => {
          setForm({ ...form, url: e.target.value });
          setError('');
        }}
        aria-label="Link URL"
        inputMode="url"
        autoFocus
      />
      {error && <div className="error small">{error}</div>}
      <input placeholder="Title (optional)" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} aria-label="Link title" />
      <input placeholder="Note (optional)" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} aria-label="Link note" />
      <select value={form.sprintId} onChange={(e) => setForm({ ...form, sprintId: e.target.value })} aria-label="Link sprint">
        <option value="">Whole project</option>
        {sprints.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </select>
      <div className="row">
        <button type="submit">{submitLabel}</button>
        <button type="button" className="secondary" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
