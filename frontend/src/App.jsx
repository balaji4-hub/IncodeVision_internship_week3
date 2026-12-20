import { useCallback, useEffect, useMemo, useState } from 'react';
import TaskForm from './components/TaskForm';
import FilterBar from './components/FilterBar';
import TaskItem from './components/TaskItem';

const API_URL = 'http://localhost:5000/api/tasks';

const HEADINGS = { all: 'All Tasks', active: 'Active Tasks', completed: 'Completed Tasks' };
const EMPTY = {
  all: 'No tasks yet. Add your first task above.',
  active: 'No active tasks left. Add a new task above or switch to All.',
  completed: 'No completed tasks yet. Check one off and it will show up here.',
};

async function request(path = '', method = 'GET', body) {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed with status ${res.status}`);
  return data;
}

const friendly = (err) =>
  err instanceof TypeError ? 'Can’t reach the API. Check that the backend is running on port 5000.' : err.message;

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('all');
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [pending, setPending] = useState(0);

  const loadTasks = useCallback(async () => {
    setStatus('loading');
    try {
      setTasks(await request());
      setStatus('ready');
    } catch (err) {
      setLoadError(friendly(err));
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  // Wraps a mutation: tracks sync state, surfaces errors, returns true on success
  const run = async (fn) => {
    setPending((n) => n + 1);
    setActionError('');
    try {
      await fn();
      return true;
    } catch (err) {
      setActionError(friendly(err));
      return false;
    } finally {
      setPending((n) => n - 1);
    }
  };

  const addTask = (data) =>
    run(async () => {
      const task = await request('', 'POST', data);
      setTasks((prev) => [task, ...prev]);
    });

  const updateTask = (id, changes) =>
    run(async () => {
      const task = await request(`/${id}`, 'PUT', changes);
      setTasks((prev) => prev.map((t) => (t._id === id ? task : t)));
    });

  const deleteTask = (id) =>
    run(async () => {
      await request(`/${id}`, 'DELETE');
      setTasks((prev) => prev.filter((t) => t._id !== id));
    });

  const clearCompleted = () =>
    run(async () => {
      const done = tasks.filter((t) => t.completed);
      const results = await Promise.allSettled(done.map((t) => request(`/${t._id}`, 'DELETE')));
      const removed = new Set(done.filter((_, i) => results[i].status === 'fulfilled').map((t) => t._id));
      setTasks((prev) => prev.filter((t) => !removed.has(t._id)));
      if (removed.size < done.length) throw new Error('Some completed tasks could not be deleted.');
    });

  const counts = useMemo(() => {
    const completed = tasks.filter((t) => t.completed).length;
    return { all: tasks.length, active: tasks.length - completed, completed };
  }, [tasks]);

  const visible =
    filter === 'all' ? tasks : tasks.filter((t) => (filter === 'completed' ? t.completed : !t.completed));

  const sync =
    status === 'error'
      ? { icon: 'cloud_off', label: 'Offline', color: 'text-error' }
      : status === 'loading' || pending > 0
        ? { icon: 'sync', label: 'Syncing', color: 'text-accent animate-spin' }
        : { icon: 'cloud_done', label: 'Synced', color: 'text-success' };

  return (
    <div className="flex flex-col max-w-[1200px] mx-auto px-gutter-lg md:px-page-margin py-gutter-xl gap-section">
      <header className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-full bg-surface text-on-surface shadow-float">
          <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-primary text-on-primary shadow-[0_2px_0_0_#002682]" aria-hidden="true">
            <span className="material-symbols-outlined text-[16px]">deployed_code</span>
          </span>
          <span className="text-title-md tracking-tight">TaskLayer</span>
        </div>

        <FilterBar filter={filter} onChange={setFilter} counts={counts} />

        <div role="status" className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-surface text-on-surface shadow-float">
          <span className={`material-symbols-outlined text-[16px] ${sync.color}`} aria-hidden="true">{sync.icon}</span>
          <span className="text-label-sm">{sync.label}</span>
        </div>
      </header>

      <section
        aria-label="Add a task"
        className="bg-surface text-on-surface rounded-xl p-gutter-xl border border-outline-variant shadow-deck flex flex-col gap-gutter-lg"
      >
        <div>
          <h1 className="text-display-lg-mobile md:text-display-lg text-balance">Focus Queue</h1>
          <p className="text-body-md text-on-surface-muted mt-gutter-xs">
            Add, edit, filter, and complete tasks. Every change syncs to your API.
          </p>
        </div>
        <TaskForm onAdd={addTask} />
      </section>

      <main className="flex flex-col gap-gutter-lg">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <h2 className="text-headline-md text-on-ground">{HEADINGS[filter]}</h2>
            <span className="px-gutter-md py-gutter-xs rounded-full bg-surface-dark text-on-surface-dark font-mono text-mono-sm tabular-nums">
              {visible.length} {visible.length === 1 ? 'task' : 'tasks'}
            </span>
          </div>
          <button
            type="button"
            onClick={clearCompleted}
            disabled={counts.completed === 0}
            className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-surface-dark text-on-surface-dark hover:bg-error hover:text-on-error disabled:opacity-50 disabled:hover:bg-surface-dark disabled:hover:text-on-surface-dark text-label-sm transition-colors duration-[140ms] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">cleaning_services</span>
            Clear Completed
          </button>
        </div>

        {actionError && (
          <div role="alert" className="flex items-center justify-between gap-gutter-md px-gutter-lg py-gutter-md rounded-lg bg-error-container text-on-error-container text-body-sm">
            <span>{actionError}</span>
            <button type="button" onClick={() => setActionError('')} className="text-label-sm underline shrink-0">
              Dismiss
            </button>
          </div>
        )}

        {status === 'loading' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg" aria-busy="true">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-36 rounded-lg bg-surface-dark animate-pulse" />
            ))}
          </div>
        )}

        {status === 'error' && (
          <div role="alert" className="bg-surface text-on-surface rounded-xl border border-outline-variant shadow-card py-section px-gutter-xl flex flex-col items-center text-center gap-gutter-md">
            <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-error-container text-error">
              <span className="material-symbols-outlined text-[24px]" aria-hidden="true">cloud_off</span>
            </span>
            <div>
              <h3 className="text-title-lg">Couldn’t load tasks</h3>
              <p className="text-body-md text-on-surface-muted mt-gutter-xs">{loadError}</p>
            </div>
            <button
              type="button"
              onClick={loadTasks}
              className="px-gutter-lg py-gutter-sm rounded-full bg-primary text-on-primary text-label-sm shadow-lip active:translate-y-0.5 transition-transform duration-[140ms]"
            >
              Retry
            </button>
          </div>
        )}

        {status === 'ready' && visible.length === 0 && (
          <div className="bg-surface text-on-surface rounded-xl border border-outline-variant shadow-card py-section px-gutter-xl flex flex-col items-center text-center gap-gutter-md">
            <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-surface-muted text-primary">
              <span className="material-symbols-outlined text-[24px]" aria-hidden="true">inbox</span>
            </span>
            <p className="text-body-md text-on-surface-muted">{EMPTY[filter]}</p>
            {filter !== 'all' && (
              <button
                type="button"
                onClick={() => setFilter('all')}
                className="px-gutter-lg py-gutter-sm rounded-full bg-primary text-on-primary text-label-sm shadow-lip active:translate-y-0.5 transition-transform duration-[140ms]"
              >
                Show All
              </button>
            )}
          </div>
        )}

        {status === 'ready' && visible.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
            {visible.map((task) => (
              <TaskItem key={task._id} task={task} onUpdate={updateTask} onDelete={deleteTask} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}