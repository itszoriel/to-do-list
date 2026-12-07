import { useEffect } from 'react';

const DURATION_MS = 5000;

/**
 * One message at a time at the bottom of the screen. Always dark, in both themes. It closes itself after 5 seconds.
 * `toast` looks like { id, message, tone: 'info' | 'error', actionLabel?, onAction? }.
 */
export default function Toast({ toast, onDismiss }) {
    useEffect(() => {
        if (!toast) return;
        const timer = setTimeout(onDismiss, DURATION_MS);

        return () => clearTimeout(timer); // a newer toast restarts the countdown
    }, [toast, onDismiss]);

    return (
        <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-5 flex justify-center px-5">
            {toast && (
                <div
                    key={toast.id}
                    role={toast.tone === 'error' ? 'alert' : 'status'}
                    className="toast-in pointer-events-auto flex max-w-md items-center gap-4 rounded-lg bg-[#1d1c1a] py-2.5 pl-4 pr-2 text-sm text-[#f7f5f0] ring-1 ring-white/10"
                >
                    <span className={toast.tone === 'error' ? 'text-[#f2b8ad]' : ''}>{toast.message}</span>
                    <div className="flex items-center">
                        {toast.actionLabel && (
                            <button
                                type="button"
                                onClick={() => {
                                    toast.onAction();
                                    onDismiss();
                                }}
                                className="rounded px-2 py-1 font-medium text-[#9fd4c2] hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white"
                            >
                                {toast.actionLabel}
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={onDismiss}
                            aria-label="Dismiss"
                            className="rounded px-2 py-1 text-white/60 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-white"
                        >
                            ✕
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
