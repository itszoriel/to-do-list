const FILTERS = [
    { value: 'all', label: 'All' },
    { value: 'active', label: 'Active' },
    { value: 'completed', label: 'Completed' },
];

// Each filter asks the API for ?status=..., so filtering happens in MySQL, not in the browser.
export default function FilterTabs({ value, onChange }) {
    return (
        <div role="group" aria-label="Show tasks" className="mt-8 flex gap-5 text-sm">
            {FILTERS.map((filter) => {
                const selected = filter.value === value;

                return (
                    <button
                        key={filter.value}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => onChange(filter.value)}
                        className={`border-b-2 pb-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                            selected ? 'border-ink font-medium text-ink' : 'border-transparent text-ink-muted hover:text-ink'
                        }`}
                    >
                        {filter.label}
                    </button>
                );
            })}
        </div>
    );
}
