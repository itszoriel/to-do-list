import { useEffect, useRef, useState } from 'react';

export default function TaskItem({ task, onToggle, onRename, onDelete }) {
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
            onRename(task, title);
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
        <li className="group flex min-h-14 items-center gap-3 py-2">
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
                <span
                    id={titleId}
                    onClick={startEditing}
                    title="Click to edit"
                    className={`min-w-0 flex-1 cursor-text break-words py-1 transition-colors ${
                        task.is_done ? 'text-ink-muted line-through decoration-ink-muted/70' : ''
                    }`}
                >
                    {task.title}
                </span>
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
