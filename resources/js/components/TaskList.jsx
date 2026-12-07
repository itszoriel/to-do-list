import TaskItem from './TaskItem';

export default function TaskList({ title, tasks, onToggle, onUpdate, onDelete }) {
    const headingId = title ? `${title.toLowerCase()}-heading` : undefined;

    return (
        <section aria-labelledby={headingId} className="mt-6">
            {title && (
                <h2 id={headingId} className="mb-1 mt-10 text-xs font-medium uppercase tracking-wider text-ink-muted">
                    {title} <span className="tabular-nums">({tasks.length})</span>
                </h2>
            )}
            <ul className="divide-y divide-line border-y border-line">
                {tasks.map((task) => (
                    <TaskItem key={task.id} task={task} onToggle={onToggle} onUpdate={onUpdate} onDelete={onDelete} />
                ))}
            </ul>
        </section>
    );
}
