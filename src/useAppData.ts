import { useEffect, useState } from 'react';
import { loadData, saveData } from './storage';
import type { AppData, Link, Project, Sprint, Task, TimeEntry } from './types';
import { newId } from './utils';

/**
 * Single source of truth for the app. Every change goes through one of the
 * actions below and is saved to localStorage automatically.
 */
export function useAppData() {
  const [data, setData] = useState<AppData>(loadData);

  useEffect(() => saveData(data), [data]);

  /** Applies `fn` to one sprint. */
  const mapSprint = (id: string, fn: (s: Sprint) => Sprint) =>
    setData((d) => ({ ...d, sprints: d.sprints.map((s) => (s.id === id ? fn(s) : s)) }));

  const actions = {
    // ---- Projects ----
    addProject(project: Omit<Project, 'id'>): string {
      const id = newId();
      setData((d) => ({ ...d, projects: [...d.projects, { ...project, id }] }));
      return id;
    },
    updateProject(id: string, changes: Partial<Omit<Project, 'id'>>) {
      setData((d) => ({ ...d, projects: d.projects.map((p) => (p.id === id ? { ...p, ...changes } : p)) }));
    },
    deleteProject(id: string) {
      setData((d) => ({
        ...d,
        projects: d.projects.filter((p) => p.id !== id),
        // Its sprints, tasks and links go with it; logged hours are kept but unlinked.
        sprints: d.sprints.filter((s) => s.projectId !== id),
        links: d.links.filter((l) => l.projectId !== id),
        entries: d.entries.map((e) => (e.projectId === id ? { ...e, projectId: null, sprintId: null } : e)),
      }));
    },

    // ---- Time entries ----
    startTimer(description: string, projectId: string | null, sprintId: string | null) {
      const entry: TimeEntry = {
        id: newId(),
        start: new Date().toISOString(),
        end: null,
        description,
        projectId,
        sprintId,
      };
      setData((d) => ({ ...d, entries: [entry, ...d.entries] }));
    },
    stopTimer() {
      const end = new Date().toISOString();
      setData((d) => ({ ...d, entries: d.entries.map((e) => (e.end === null ? { ...e, end } : e)) }));
    },
    addEntry(entry: Omit<TimeEntry, 'id'>) {
      setData((d) => ({
        ...d,
        entries: [{ ...entry, id: newId() }, ...d.entries].sort((a, b) => b.start.localeCompare(a.start)),
      }));
    },
    /** Changes an entry's times, description, project or sprint. */
    updateEntry(id: string, changes: Partial<Omit<TimeEntry, 'id'>>) {
      setData((d) => ({
        ...d,
        entries: d.entries
          .map((e) => (e.id === id ? { ...e, ...changes } : e))
          .sort((x, y) => y.start.localeCompare(x.start)),
      }));
    },
    deleteEntry(id: string) {
      setData((d) => ({ ...d, entries: d.entries.filter((e) => e.id !== id) }));
    },

    // ---- Sprints ----
    /** Creates a sprint, optionally with a starting list of task titles. */
    addSprint(sprint: Omit<Sprint, 'id' | 'tasks'>, taskTitles: string[] = []) {
      const tasks: Task[] = taskTitles.map((title) => ({ id: newId(), title, done: false }));
      setData((d) => ({
        ...d,
        sprints: [...d.sprints, { ...sprint, id: newId(), tasks }].sort((a, b) =>
          a.startDate.localeCompare(b.startDate),
        ),
      }));
    },
    /** Changes a sprint's name, dates or goal. */
    updateSprint(id: string, changes: Partial<Pick<Sprint, 'name' | 'startDate' | 'endDate' | 'goal'>>) {
      setData((d) => ({
        ...d,
        sprints: d.sprints
          .map((s) => (s.id === id ? { ...s, ...changes } : s))
          .sort((a, b) => a.startDate.localeCompare(b.startDate)),
      }));
    },
    deleteSprint(id: string) {
      setData((d) => ({
        ...d,
        sprints: d.sprints.filter((s) => s.id !== id),
        // Keep the hours and links, just unlink them from the deleted sprint.
        entries: d.entries.map((e) => (e.sprintId === id ? { ...e, sprintId: null } : e)),
        links: d.links.map((l) => (l.sprintId === id ? { ...l, sprintId: null } : l)),
      }));
    },
    addTask(sprintId: string, title: string) {
      const task: Task = { id: newId(), title, done: false };
      mapSprint(sprintId, (s) => ({ ...s, tasks: [...s.tasks, task] }));
    },
    renameTask(sprintId: string, taskId: string, title: string) {
      mapSprint(sprintId, (s) => ({
        ...s,
        tasks: s.tasks.map((t) => (t.id === taskId ? { ...t, title } : t)),
      }));
    },
    toggleTask(sprintId: string, taskId: string) {
      mapSprint(sprintId, (s) => ({
        ...s,
        tasks: s.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)),
      }));
    },
    deleteTask(sprintId: string, taskId: string) {
      mapSprint(sprintId, (s) => ({ ...s, tasks: s.tasks.filter((t) => t.id !== taskId) }));
    },

    // ---- Links ----
    addLink(link: Omit<Link, 'id' | 'createdAt'>) {
      const full: Link = { ...link, id: newId(), createdAt: new Date().toISOString() };
      setData((d) => ({ ...d, links: [...d.links, full] }));
    },
    updateLink(id: string, changes: Partial<Pick<Link, 'title' | 'url' | 'note' | 'sprintId'>>) {
      setData((d) => ({ ...d, links: d.links.map((l) => (l.id === id ? { ...l, ...changes } : l)) }));
    },
    deleteLink(id: string) {
      setData((d) => ({ ...d, links: d.links.filter((l) => l.id !== id) }));
    },

    // ---- Whole data set ----
    replaceAll(next: AppData) {
      setData(next);
    },
  };

  return { data, actions };
}

export type Actions = ReturnType<typeof useAppData>['actions'];
