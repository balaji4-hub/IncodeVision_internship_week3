import { useState } from 'react';

export const PRIORITIES = ['low', 'medium', 'high'];
export const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// Shared by the add form and the inline editor in TaskItem
export function PriorityPicker({ value, onChange }) {
  return (
    <div role="radiogroup" aria-label="Task priority" className="inline-flex items-center gap-gutter-xs">
      {PRIORITIES.map((p) => (
        <button
          key={p}
          type="button"
          role="radio"
          aria-checked={value === p}
          onClick={() => onChange(p)}
          className={`px-gutter-md py-gutter-xs rounded-full text-label-sm transition duration-[140ms] ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
            value === p
              ? 'bg-primary-container text-on-primary-container'
              : 'bg-surface-muted text-on-surface-muted hover:bg-outline-variant'
          }`}
        >
          {cap(p)}
        </button>
      ))}
    </div>
  );
}

export default function TaskForm({ onAdd }) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('medium');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed || busy) return;
    setBusy(true);
    const ok = await onAdd({ title: trimmed, priority });
    setBusy(false);
    if (ok) setTitle('');
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-md">
        <label className="relative flex-1 flex items-center">
          <span className="sr-only">New task title</span>
          <span aria-hidden="true" className="material-symbols-outlined absolute left-gutter-lg text-primary text-[20px]">
            add_circle
          </span>
          <input
            type="text"
            required
            autoComplete="off"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What needs to be shipped next?"
            className="w-full pl-11 pr-gutter-lg py-gutter-md rounded-full bg-surface-muted text-on-surface placeholder:text-on-surface-muted/70 border border-outline-variant text-body-md focus:bg-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors duration-[140ms]"
          />
        </label>
        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded-full bg-primary text-on-primary text-label-lg shadow-lip-lg hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-[0_1px_0_0_#002682] disabled:opacity-60 transition-transform duration-[140ms] ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add_task</span>
          Add Task
        </button>
      </div>

      <div className="flex items-center gap-gutter-sm">
        <span className="text-label-sm text-on-surface-muted">Priority:</span>
        <PriorityPicker value={priority} onChange={setPriority} />
      </div>
    </form>
  );
}