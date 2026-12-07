import { useEffect, useState } from 'react';

/**
 * Waits until the user stops typing for 300 ms before searching,
 * so we send one request per pause instead of one per key press.
 */
export default function SearchBox({ onSearch }) {
    const [text, setText] = useState('');

    useEffect(() => {
        const timer = setTimeout(() => onSearch(text.trim()), 300);

        return () => clearTimeout(timer); // typing again cancels the pending search
    }, [text, onSearch]);

    return (
        <div className="relative w-full sm:w-52">
            <label htmlFor="search" className="sr-only">
                Search tasks
            </label>
            <svg viewBox="0 0 16 16" aria-hidden="true" className="pointer-events-none absolute left-0 top-1/2 size-3.5 -translate-y-1/2 text-ink-muted">
                <circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
                <path d="M10.5 10.5L14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <input
                id="search"
                type="search"
                value={text}
                onChange={(event) => setText(event.target.value)}
                onKeyDown={(event) => event.key === 'Escape' && setText('')}
                placeholder="Search"
                autoComplete="off"
                className="w-full border-b border-transparent bg-transparent py-1 pl-6 text-sm outline-none placeholder:text-ink-muted/80 focus:border-ink"
            />
        </div>
    );
}
