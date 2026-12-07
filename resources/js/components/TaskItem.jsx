import { useEffect, useRef, useState } from 'react';
import DueDate from './DueDate';
import PrioritySelect from './PrioritySelect';

export default function TaskItem({ task, onToggle, onUpdate, onDelete }) {
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState(task.title);
    const [confirming, setConfirming] = useState(false);
    const inputRef = useRef(null);
    const cancelRef = useRef(null);

    useEffect(() => {
        if (editing) inputRef.current?.select();
    }, [editing]);

    useEffect(() => {
        if (confirming) cancelRef.current?.focus();
    }, [confirming]);

    function startEditing() {
        setDraft(task.title);
        setEditing(true);
    }

    function save() {
        if (!editing) return;
        setEditing(false);
        const title = draft.trim();
        if (title && title !== task.title) {
            onUpdate(task, { title });
        }
    }

    function handleKeyDown(event) {
        if (event.key === 'Enter') {
            event.preventDefault();
            save();
        }
        if (event.key === 'Escape') {
            setEditing(false); // cancel: throw the draft away
        }
    }

    const titleId = `task-${task.id}-title`;

    return (
        <li className="row-in group flex min-h-14 items-center gap-3 py-2">
            <span className="relative flex size-5 shrink-0">
                <input
                    type="checkbox"
                    aria-label={task.title}
                    checked={task.is_done}
                    onChange={() => onToggle(task)}
                    className="peer size-5 cursor-pointer appearance-none rounded-[5px] border-[1.5px] border-ink/40 transition-colors checked:border-accent checked:bg-accent hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                />
                <svg
                    viewBox="0 0 16 16"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 m-auto size-3.5 text-paper opacity-0 peer-checked:opacity-100"
                >
                    <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </span>

            {editing ? (
                <input
                    ref={inputRef}
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    onKeyDown={handleKeyDown}
                    onBlur={save}
                    maxLength={255}
                    aria-label="Edit task title"
                    className="min-w-0 flex-1 border-b border-ink bg-transparent py-1 outline-none"
                />
            ) : (
                <div className="min-w-0 flex-1 py-1">
                    <span
                        id={titleId}
                        onClick={startEditing}
                        title="Click to edit"
                        className={`block cursor-text break-words transition-colors ${
                            task.is_done ? 'text-ink-muted line-through decoration-ink-muted/70' : ''
                        }`}
                    >
                        {task.title}
                    </span>
                    <div className="-ml-0.5 mt-0.5 flex items-center gap-2">
                        <PrioritySelect
                            value={task.priority}
                            muted={task.is_done}
                            label={`Priority for "${task.title}"`}
                            onChange={(priority) => onUpdate(task, { priority })}
                        />
                        {/* A done task only shows its due date if it had one. */}
                        {(!task.is_done || task.due_date) && (
                            <DueDate
                                value={task.due_date}
                                isDone={task.is_done}
                                label={`Due date for "${task.title}"`}
                                onChange={(due_date) => onUpdate(task, { due_date })}
                                className={task.due_date ? '' : 'sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100'}
                            />
                        )}
                        {task.is_done && task.completed_at && (
                            <time dateTime={task.completed_at} className="text-xs text-ink-muted">
                                Done {timeAgo(task.completed_at)}
                            </time>
                        )}
                    </div>
                </div>
            )}

            {!editing && (
                <div className="flex shrink-0 items-center gap-1 text-sm sm:opacity-0 sm:transition-opacity sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
                    {confirming ? (
                        <>
                            {/* Cancel sits where "Delete" was, so a double-click never deletes by accident. */}
                            <span className="mr-1 text-ink-muted">Delete?</span>
                            <ActionButton key="cancel" ref={cancelRef} onClick={() => setConfirming(false)}>
                                Cancel
                            </ActionButton>
                            <ActionButton key="confirm" tone="danger" onClick={() => onDelete(task)}>
                                Delete
                            </ActionButton>
                        </>
                    ) : (
                        <>
                            <ActionButton onClick={startEditing} aria-label={`Edit "${task.title}"`}>
                                Edit
                            </ActionButton>
                            <ActionButton onClick={() => setConfirming(true)} aria-label={`Delete "${task.title}"`}>
                                Delete
                            </ActionButton>
                        </>
                    )}
                </div>
            )}
        </li>
    );
}

function ActionButton({ tone, ref, ...props }) {
    const color = tone === 'danger' ? 'text-danger font-medium' : 'text-ink-muted hover:text-ink';

    return (
        <button
            ref={ref}
            type="button"
            className={`rounded px-2 py-1 ${color} hover:bg-ink/5 focus-visible:outline-2 focus-visible:outline-accent`}
            {...props}
        />
    );
}

const relative = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });

/** "just now", "5 minutes ago", "2 hours ago", "yesterday", "3 days ago". */
function timeAgo(isoDate) {
    const seconds = Math.round((new Date(isoDate) - Date.now()) / 1000);
    if (seconds > -60) return 'just now';

    const minutes = Math.round(seconds / 60);
    if (minutes > -60) return relative.format(minutes, 'minute');

    const hours = Math.round(minutes / 60);
    if (hours > -24) return relative.format(hours, 'hour');

    return relative.format(Math.round(hours / 24), 'day');
}
