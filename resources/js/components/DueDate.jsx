// "2026-12-07" for the user's own timezone (toISOString() would use UTC and can be off by a day).
function todayString() {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    return `${now.getFullYear()}-${month}-${day}`;
}

function formatDate(value) {
    const [year, month, day] = value.split('-').map(Number);

    return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(new Date(year, month - 1, day));
}

/** What to show for a due date. Only active tasks can be overdue. */
export function describeDueDate(dueDate, isDone) {
    if (!dueDate) return null;

    const today = todayString();
    if (dueDate === today) return { text: 'Due today', tone: 'text-ink font-medium' };
    if (dueDate < today && !isDone) return { text: `Overdue · ${formatDate(dueDate)}`, tone: 'text-danger font-medium' };

    return { text: `Due ${formatDate(dueDate)}`, tone: 'text-ink-muted' };
}

/**
 * Shows the due date as text. A real <input type="date"> sits on top (invisible),
 * so clicking or tabbing to it opens the browser's own date picker.
 */
export default function DueDate({ value, isDone = false, onChange, label = 'Due date', emptyText = 'Add due date', className = '' }) {
    const due = describeDueDate(value, isDone);

    return (
        <span className={`relative inline-flex rounded px-1 py-0.5 text-xs focus-within:outline-2 focus-within:outline-accent hover:bg-ink/5 ${className}`}>
            <span aria-hidden="true" className={due ? (isDone ? 'text-ink-muted' : due.tone) : 'text-ink-muted'}>
                {due ? due.text : emptyText}
            </span>
            <input
                type="date"
                aria-label={label}
                value={value ?? ''}
                onChange={(event) => onChange(event.target.value || null)}
                className="absolute inset-0 cursor-pointer opacity-0"
            />
        </span>
    );
}
