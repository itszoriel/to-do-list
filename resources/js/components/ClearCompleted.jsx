import { useEffect, useRef, useState } from 'react';

// Same two-step pattern as deleting one task: ask first, Cancel gets focus.
export default function ClearCompleted({ count, onClear }) {
    const [confirming, setConfirming] = useState(false);
    const cancelRef = useRef(null);

    useEffect(() => {
        if (confirming) cancelRef.current?.focus();
    }, [confirming]);

    const button = 'rounded px-2 py-1 text-xs hover:bg-ink/5 focus-visible:outline-2 focus-visible:outline-accent';

    if (!confirming) {
        return (
            <button type="button" onClick={() => setConfirming(true)} className={`${button} text-ink-muted hover:text-ink`}>
                Clear completed
            </button>
        );
    }

    return (
        <div className="flex items-center gap-1 text-xs">
            <span className="mr-1 text-ink-muted">
                Delete {count} completed {count === 1 ? 'task' : 'tasks'}?
            </span>
            <button ref={cancelRef} type="button" onClick={() => setConfirming(false)} className={`${button} text-ink-muted hover:text-ink`}>
                Cancel
            </button>
            <button
                type="button"
                onClick={() => {
                    setConfirming(false);
                    onClear();
                }}
                className={`${button} font-medium text-danger`}
            >
                Clear
            </button>
        </div>
    );
}
