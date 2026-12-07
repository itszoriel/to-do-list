import { useState } from 'react';
import DueDate from './DueDate';
import PrioritySelect from './PrioritySelect';

export default function TaskForm({ onAdd }) {
    const [title, setTitle] = useState('');
    const [priority, setPriority] = useState('medium');
    const [dueDate, setDueDate] = useState(null);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);

    async function handleSubmit(event) {
        event.preventDefault();
        if (!title.trim()) {
            return;
        }

        setSaving(true);
        setError(null);
        try {
            await onAdd({ title: title.trim(), priority, due_date: dueDate });
            setTitle('');
            setPriority('medium');
            setDueDate(null);
        } catch (err) {
            // Show the first validation message from Laravel, e.g. "The title field must not be greater than 255 characters."
            setError(err.errors?.title?.[0] ?? err.message);
        } finally {
            setSaving(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} className="mt-8">
            <label htmlFor="new-task" className="sr-only">
                New task
            </label>
            <div className="flex items-center gap-2 border-b border-ink/25 focus-within:border-ink">
                <input
                    id="new-task"
                    type="text"
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    placeholder="Add a task"
                    autoComplete="off"
                    maxLength={255}
                    aria-invalid={error ? 'true' : undefined}
                    aria-describedby={error ? 'new-task-error' : undefined}
                    className="min-w-0 flex-1 bg-transparent py-3 text-lg outline-none placeholder:text-ink-muted/70"
                />
                <DueDate value={dueDate} onChange={setDueDate} label="Due date for the new task" emptyText="No date" />
                <PrioritySelect value={priority} onChange={setPriority} label="Priority for the new task" />
                <button
                    type="submit"
                    disabled={saving || !title.trim()}
                    className="rounded-md bg-ink px-3.5 py-1.5 text-sm font-medium text-paper transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-30"
                >
                    {saving ? 'Adding…' : 'Add'}
                </button>
            </div>
            {error && (
                <p id="new-task-error" className="mt-2 text-sm text-danger">
                    {error}
                </p>
            )}
        </form>
    );
}
