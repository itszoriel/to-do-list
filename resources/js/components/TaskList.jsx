import TaskItem from './TaskItem';

export default function TaskList({ title, action, tasks, onToggle, onUpdate, onDelete }) {
    const headingId = title ? `${title.toLowerCase()}-heading` : undefined;

    return (
        <section aria-labelledby={headingId} className="mt-6">
            {(title || action) && (
                <div className={`mb-1 flex items-center justify-between gap-4 ${title ? 'mt-10' : ''}`}>
                    {title ? (
                        <h2 id={headingId} className="text-xs font-medium uppercase tracking-wider text-ink-muted">
                            {title} <span className="tabular-nums">({tasks.length})</span>
                        </h2>
                    ) : (
                        <span />
                    )}
                    {action}
                </div>
            )}
            <ul className="divide-y divide-line border-y border-line">
                {tasks.map((task) => (
                    <TaskItem key={task.id} task={task} onToggle={onToggle} onUpdate={onUpdate} onDelete={onDelete} />
                ))}
            </ul>
        </section>
    );
}
