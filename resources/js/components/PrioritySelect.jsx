export const PRIORITIES = ['high', 'medium', 'low'];

const LABELS = { high: 'High', medium: 'Medium', low: 'Low' };

// Text color plus a dot, so priority is not shown by color alone.
const STYLES = {
    high: 'text-danger',
    medium: 'text-ochre',
    low: 'text-ink-muted',
};

/**
 * A native <select> styled as a small colored label.
 * Native keeps it keyboard and screen-reader friendly for free.
 */
export default function PrioritySelect({ value, onChange, muted = false, label = 'Priority', className = '' }) {
    return (
        <span className={`relative inline-flex items-center ${className}`}>
            <span aria-hidden="true" className={`pointer-events-none absolute left-0 size-1.5 rounded-full bg-current ${muted ? 'text-ink-muted' : STYLES[value]}`} />
            <select
                aria-label={label}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                className={`cursor-pointer appearance-none rounded bg-transparent [field-sizing:content] py-0.5 pl-3 pr-1 text-xs font-medium hover:bg-ink/5 focus-visible:outline-2 focus-visible:outline-accent ${
                    muted ? 'text-ink-muted' : STYLES[value]
                }`}
            >
                {PRIORITIES.map((priority) => (
                    <option key={priority} value={priority} className="text-ink">
                        {LABELS[priority]}
                    </option>
                ))}
            </select>
        </span>
    );
}
