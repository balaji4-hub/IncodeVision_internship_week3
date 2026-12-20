import { useState } from 'react';
import { PriorityPicker, cap } from './TaskForm';

const BADGE = {
  low: 'bg-surface-muted text-on-surface-muted',
  medium: 'bg-accent-container text-on-accent-container',
  high: 'bg-warning-container text-on-warning-container',
};

const reduceMotion =
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function TaskItem({ task, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [priority, setPriority] = useState(task.priority);
  const [busy, setBusy] = useState(false);

  const startEdit = () => {
    setTitle(task.title);
    setPriority(task.priority);
    setEditing(true);
  };

  const save = async (e) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed || busy) return;
    setBusy(true);
    const ok = await onUpdate(task._id, { title: trimmed, priority });
    setBusy(false);
    if (ok) setEditing(false);
  };

  const tilt = (e) => {
    if (reduceMotion || editing) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width - 0.5) * 12;
    const y = ((e.clientY - r.top) / r.height - 0.5) * -12;
    e.currentTarget.style.transform = `perspective(1000px) rotateX(${y}deg) rotateY(${x}deg) translateZ(6px)`;
  };
  const settle = (e) => {
    e.currentTarget.style.transform = '';
  };

  return (
    <article
      onMouseMove={tilt}
      onMouseLeave={settle}
      className={`task-enter ${
        task.completed ? 'bg-surface-muted' : 'bg-surface'
      } text-on-surface rounded-lg p-gutter-lg border border-outline-variant shadow-card flex flex-col justify-between gap-gutter-md transition-transform duration-[220ms] ease-card-tilt`}
    >
      {editing ? (
        <form onSubmit={save} className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="text-label-sm text-on-surface-muted">Edit task title</span>
            <input
              autoFocus
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-gutter-md py-gutter-sm rounded-md bg-surface-muted text-on-surface border border-primary text-body-md focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </label>
          <PriorityPicker value={priority} onChange={setPriority} />
          <div className="flex items-center justify-end gap-gutter-sm">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="px-gutter-md py-gutter-xs rounded-full bg-surface-muted text-on-surface-muted text-label-sm hover:bg-outline-variant transition-colors duration-[140ms]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="px-gutter-lg py-gutter-xs rounded-full bg-primary text-on-primary text-label-sm shadow-[0_2px_0_0_#002682] active:translate-y-0.5 disabled:opacity-60 transition-transform duration-[140ms]"
            >
              Save Changes
            </button>
          </div>
        </form>
      ) : (
        <>
          <div className="flex items-start gap-gutter-md min-w-0">
            <button
              type="button"
              role="checkbox"
              aria-checked={task.completed}
              aria-label={task.completed ? 'Mark task as active' : 'Mark task as completed'}
              onClick={() => onUpdate(task._id, { completed: !task.completed })}
              className={`mt-0.5 w-6 h-6 shrink-0 rounded-full border-2 flex items-center justify-center transition-transform duration-[320ms] ease-spring-pop active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                task.completed
                  ? 'bg-success border-success text-on-success scale-105'
                  : 'bg-surface border-outline text-transparent hover:border-primary'
              }`}
            >
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">check</span>
            </button>
            <div className="min-w-0">
              <h3
                onDoubleClick={startEdit}
                title="Double-click to edit"
                className={`text-title-md text-pretty break-words ${
                  task.completed ? 'line-through text-on-surface-muted' : 'text-on-surface'
                }`}
              >
                {task.title}
              </h3>
              {task.description && (
                <p className="text-body-sm text-on-surface-muted mt-gutter-xs break-words">{task.description}</p>
              )}
            </div>
          </div>

          <div>
            <span className={`inline-flex px-gutter-sm py-0.5 rounded-full text-label-sm ${BADGE[task.priority]}`}>
              {cap(task.priority)}
            </span>
          </div>

          <footer className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
            <span className="font-mono text-mono-sm text-on-surface-muted">
              {new Date(task.updatedAt).toLocaleString([], {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
            <div className="flex items-center gap-gutter-xs">
              <button
                type="button"
                aria-label="Edit task"
                onClick={startEdit}
                className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-surface-muted text-on-surface-muted hover:bg-primary-container hover:text-on-primary-container active:scale-95 transition duration-[140ms] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">edit</span>
              </button>
              <button
                type="button"
                aria-label="Delete task"
                onClick={() => onDelete(task._id)}
                className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-surface-muted text-on-surface-muted hover:bg-error-container hover:text-on-error-container active:scale-95 transition duration-[140ms] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">delete</span>
              </button>
            </div>
          </footer>
        </>
      )}
    </article>
  );
}