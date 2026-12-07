import { useCallback, useEffect, useState } from 'react';
import * as api from '../api/tasks';
import FilterTabs from './FilterTabs';
import TaskForm from './TaskForm';
import TaskList from './TaskList';

const today = new Intl.DateTimeFormat(undefined, { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());

export default function App() {
    const [tasks, setTasks] = useState([]);
    const [counts, setCounts] = useState({ active: 0, completed: 0 });
    const [status, setStatus] = useState('all');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // The server is the source of truth: after every change we ask it for the list again,
    // so sorting, filtering and counts always match the database.
    const refresh = useCallback(async () => {
        try {
            const { data, meta } = await api.listTasks({ status });
            setTasks(data);
            setCounts(meta);
            setError(null);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [status]);

    useEffect(() => {
        setLoading(true);
        refresh();
    }, [refresh]);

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
            setError(err.message);
        }
        await refresh(); // also rolls back the checkbox if the request failed
    }

    // Used for title and priority changes: only the changed fields are sent (PATCH).
    async function editTask(task, fields) {
        try {
            await api.updateTask(task.id, fields);
        } catch (err) {
            setError(err.message);
        }
        await refresh();
    }

    async function removeTask(task) {
        try {
            await api.deleteTask(task.id);
        } catch (err) {
            setError(err.message);
        }
        await refresh();
    }

    const handlers = { onToggle: toggleTask, onUpdate: editTask, onDelete: removeTask };
    const active = tasks.filter((t) => !t.is_done);
    const completed = tasks.filter((t) => t.is_done);

    return (
        <main className="mx-auto max-w-xl px-5 py-12 sm:py-20">
            <header>
                <p className="text-sm text-ink-muted">{today}</p>
                <h1 className="mt-1 text-3xl font-semibold tracking-tight">Tasks</h1>
                <p className="mt-2 text-sm text-ink-muted" aria-live="polite">
                    {counts.active} active · {counts.completed} completed
                </p>
            </header>

            <TaskForm onAdd={addTask} />

            <FilterTabs value={status} onChange={setStatus} />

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
                <EmptyState status={status} />
            ) : (
                <>
                    {active.length > 0 && <TaskList tasks={active} {...handlers} />}
                    {completed.length > 0 && (
                        <TaskList title={status === 'all' ? 'Completed' : null} tasks={completed} {...handlers} />
                    )}
                </>
            )}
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

function EmptyState({ status }) {
    const [title, hint] = emptyText[status];

    return (
        <div role="status" className="mt-10 border-t border-line pt-10 text-center">
            <p className="font-medium">{title}</p>
            <p className="mt-1 text-sm text-ink-muted">{hint}</p>
        </div>
    );
}
