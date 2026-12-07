import { useCallback, useEffect, useState } from 'react';
import * as api from '../api/tasks';
import ClearCompleted from './ClearCompleted';
import FilterTabs from './FilterTabs';
import SearchBox from './SearchBox';
import TaskForm from './TaskForm';
import TaskList from './TaskList';
import ThemeToggle from './ThemeToggle';
import Toast from './Toast';

const today = new Intl.DateTimeFormat(undefined, { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());

export default function App() {
    const [tasks, setTasks] = useState([]);
    const [counts, setCounts] = useState({ active: 0, completed: 0 });
    const [status, setStatus] = useState('all');
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null); // only for loading the list; other errors use a toast
    const [toast, setToast] = useState(null);

    const showToast = (fields) => setToast({ id: Date.now(), tone: 'info', ...fields });
    const showError = (err) => showToast({ message: err.message, tone: 'error' });
    const dismissToast = useCallback(() => setToast(null), []);

    // The server is the source of truth: after every change we ask it for the list again,
    // so sorting, filtering and counts always match the database.
    const refresh = useCallback(async () => {
        try {
            const { data, meta } = await api.listTasks({ status, search });
            setTasks(data);
            setCounts(meta);
            setError(null);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [status, search]);

    // Runs on first load and whenever the filter or search changes.
    // The skeleton only shows on the very first load, so typing in search does not flicker.
    useEffect(() => {
        refresh();
    }, [refresh]);

    // Keyboard shortcuts: "n" jumps to the new-task box, "/" jumps to search.
    // Ignored while typing in a field, so you can still type those letters in a task.
    useEffect(() => {
        function handleKeyDown(event) {
            if (event.ctrlKey || event.metaKey || event.altKey) return;
            if (event.target.closest('input, textarea, select, [contenteditable]')) return;

            const target = { n: 'new-task', '/': 'search' }[event.key];
            if (target) {
                event.preventDefault();
                document.getElementById(target)?.focus();
            }
        }

        window.addEventListener('keydown', handleKeyDown);

        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    async function addTask(fields) {
        await api.createTask(fields); // errors bubble up to TaskForm, which shows them under the input
        await refresh();
    }

    async function toggleTask(task) {
        // Optimistic: cross it out right away, then confirm with the server.
        setTasks((current) => current.map((t) => (t.id === task.id ? { ...t, is_done: !t.is_done } : t)));
        try {
            await api.updateTask(task.id, { is_done: !task.is_done });
        } catch (err) {
            showError(err);
        }
        await refresh(); // also rolls back the checkbox if the request failed
    }

    // Used for title and priority changes: only the changed fields are sent (PATCH).
    async function editTask(task, fields) {
        try {
            await api.updateTask(task.id, fields);
        } catch (err) {
            showError(err);
        }
        await refresh();
    }

    async function removeTask(task) {
        try {
            await api.deleteTask(task.id);
            showToast({ message: 'Task deleted', actionLabel: 'Undo', onAction: () => restoreTask(task) });
        } catch (err) {
            showError(err);
        }
        await refresh();
    }

    // Undo = create the same task again through the API (it gets a new id).
    async function restoreTask(task) {
        try {
            await api.createTask({
                title: task.title,
                priority: task.priority,
                due_date: task.due_date,
                is_done: task.is_done,
            });
            showToast({ message: 'Task restored' });
        } catch (err) {
            showError(err);
        }
        await refresh();
    }

    async function clearCompleted() {
        const cleared = counts.completed;
        try {
            await api.clearCompleted();
            showToast({ message: `Cleared ${cleared} completed ${cleared === 1 ? 'task' : 'tasks'}` });
        } catch (err) {
            showError(err);
        }
        await refresh();
    }

    const handlers = { onToggle: toggleTask, onUpdate: editTask, onDelete: removeTask };
    const active = tasks.filter((t) => !t.is_done);
    const completed = tasks.filter((t) => t.is_done);

    return (
        <main className="mx-auto max-w-xl px-5 py-12 sm:py-20">
            <header>
                <div className="flex items-center justify-between">
                    <p className="text-sm text-ink-muted">{today}</p>
                    <ThemeToggle />
                </div>
                <h1 className="mt-1 text-3xl font-semibold tracking-tight">Tasks</h1>
                <p className="mt-2 text-sm text-ink-muted" aria-live="polite">
                    {counts.active} active · {counts.completed} completed
                </p>
            </header>

            <TaskForm onAdd={addTask} />

            <div className="mt-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
                <FilterTabs value={status} onChange={setStatus} />
                <SearchBox onSearch={setSearch} />
            </div>

            {error && (
                <div role="alert" className="mt-6 flex items-start justify-between gap-4 border-l-2 border-danger pl-3 text-sm">
                    <p className="text-danger">{error}</p>
                    <button type="button" onClick={refresh} className="shrink-0 font-medium underline underline-offset-4">
                        Try again
                    </button>
                </div>
            )}

            {loading ? (
                <LoadingRows />
            ) : tasks.length === 0 ? (
                <EmptyState status={status} search={search} />
            ) : (
                <>
                    {active.length > 0 && <TaskList tasks={active} {...handlers} />}
                    {completed.length > 0 && (
                        <TaskList
                            title={status === 'all' ? 'Completed' : null}
                            tasks={completed}
                            action={<ClearCompleted count={counts.completed} onClear={clearCompleted} />}
                            {...handlers}
                        />
                    )}
                </>
            )}
            <p className="mt-16 hidden text-xs text-ink-muted sm:block">
                Press <Key>n</Key> to add a task and <Key>/</Key> to search. Esc cancels an edit.
            </p>

            <Toast toast={toast} onDismiss={dismissToast} />
        </main>
    );
}

function LoadingRows() {
    return (
        <div className="mt-6 space-y-3" role="status" aria-label="Loading tasks">
            {[70, 45, 60].map((width) => (
                <div key={width} className="h-5 animate-pulse rounded bg-line" style={{ width: `${width}%` }} />
            ))}
        </div>
    );
}

const emptyText = {
    all: ['No tasks yet.', 'Add one above. When you finish it, it stays here, crossed out.'],
    active: ['Nothing left to do.', 'Every task is done.'],
    completed: ['Nothing completed yet.', 'Tick a task to see it here.'],
};

function EmptyState({ status, search }) {
    const [title, hint] = search ? [`Nothing matches "${search}".`, 'Try a shorter word.'] : emptyText[status];

    return (
        <div role="status" className="mt-10 border-t border-line pt-10 text-center">
            <svg viewBox="0 0 48 48" aria-hidden="true" className="mx-auto mb-4 size-12 text-ink-muted/60">
                <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="9" y="6" width="30" height="36" rx="3" />
                    <path d="M16 17l3 3 5-6M28 17h5M16 27h17M16 34h11" />
                </g>
            </svg>
            <p className="font-medium">{title}</p>
            <p className="mt-1 text-sm text-ink-muted">{hint}</p>
        </div>
    );
}

function Key({ children }) {
    return <kbd className="rounded border border-line px-1 py-px font-sans text-ink">{children}</kbd>;
}
