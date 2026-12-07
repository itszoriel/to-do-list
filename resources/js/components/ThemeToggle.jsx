import { useState } from 'react';

// The starting theme is already set on <html> by a small script in app.blade.php.
export default function ThemeToggle() {
    const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));

    function toggle() {
        const next = !dark;
        document.documentElement.classList.toggle('dark', next);
        localStorage.setItem('theme', next ? 'dark' : 'light'); // remembered for next visit
        setDark(next);
    }

    return (
        <button
            type="button"
            onClick={toggle}
            aria-pressed={dark}
            className="flex items-center gap-1.5 rounded px-2 py-1 text-sm text-ink-muted hover:bg-ink/5 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
        >
            <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5">
                {dark ? (
                    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                        <circle cx="8" cy="8" r="3" />
                        <path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1" />
                    </g>
                ) : (
                    <path d="M13.5 9.5A5.5 5.5 0 0 1 6.5 2.5a5.5 5.5 0 1 0 7 7z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                )}
            </svg>
            {dark ? 'Light' : 'Dark'}
        </button>
    );
}
