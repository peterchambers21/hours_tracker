// Core data model. Everything the app knows lives in one `AppData` object,
// which is saved to the browser's localStorage (see storage.ts).
//
//   Project ─┬─ Sprint ── Task
//            ├─ TimeEntry (optionally also linked to one of the project's sprints)
//            └─ Link      (optionally also linked to one of the project's sprints)

export interface Project {
  id: string;
  name: string;
  description: string;
}

export interface TimeEntry {
  id: string;
  /** ISO timestamp the work started. */
  start: string;
  /** ISO timestamp the work ended; `null` while the timer is still running. */
  end: string | null;
  description: string;
  /** Project this work counts toward, if any. */
  projectId: string | null;
  /** Sprint this work counts toward, if any. Always a sprint of `projectId`. */
  sprintId: string | null;
}

export interface Task {
  id: string;
  title: string;
  done: boolean;
}

export interface Sprint {
  id: string;
  projectId: string;
  name: string;
  /** Dates as YYYY-MM-DD (inclusive). */
  startDate: string;
  endDate: string;
  goal: string;
  tasks: Task[];
}

/**
 * A web link to something important for a project: a repo, a Google Doc, a design...
 * Only http(s) links are allowed, so a link works on any device and for anyone the
 * file is shared with (a path on one computer would not).
 */
export interface Link {
  id: string;
  projectId: string;
  /** Sprint this link belongs to, if any. Always a sprint of `projectId`. */
  sprintId: string | null;
  title: string;
  url: string;
  note: string;
  /** ISO timestamp the link was added. */
  createdAt: string;
}

export interface AppData {
  /** Bump this when the shape changes and add a migration in storage.ts. */
  version: 3;
  projects: Project[];
  entries: TimeEntry[];
  sprints: Sprint[];
  links: Link[];
}

export const emptyData: AppData = { version: 3, projects: [], entries: [], sprints: [], links: [] };
