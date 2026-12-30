import { useEffect, useRef } from 'react';
import { Search, X } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  resultCount?: number;
  autoFocus?: boolean;
}

export default function SearchBar({ value, onChange, resultCount, autoFocus }: SearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);

      if (event.key === '/' && !isTyping) {
        event.preventDefault();
        inputRef.current?.focus();
      } else if (event.key === 'Escape' && document.activeElement === inputRef.current && value) {
        onChange('');
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onChange, value]);

  return (
    <div className="w-full">
      <div className="relative flex items-center border-b-2 border-black transition-colors focus-within:border-black dark:border-white dark:focus-within:border-white">
        <Search
          className="pointer-events-none h-5 w-5 shrink-0 text-black dark:text-white"
          strokeWidth={2}
        />
        <input
          id="tool-search-input"
          ref={inputRef}
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Search tools..."
          aria-label="Search tools"
          className="h-14 w-full appearance-none bg-transparent pl-3.5 pr-16 font-display text-xl font-medium tracking-tight text-black placeholder:text-neutral-400 focus:outline-none sm:text-2xl dark:text-white dark:placeholder:text-neutral-600"
        />
        {value ? (
          <button
            type="button"
            onClick={() => {
              onChange('');
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="flex h-10 shrink-0 cursor-pointer items-center gap-1.5 px-2 text-xs font-medium text-neutral-600 transition-colors hover:text-black dark:text-neutral-400 dark:hover:text-white"
          >
            <span>Clear</span>
            <X className="h-3.5 w-3.5" strokeWidth={2} />
          </button>
        ) : (
          <kbd
            aria-hidden="true"
            className="pointer-events-none hidden shrink-0 border border-neutral-300 px-2 py-0.5 font-mono text-xs text-neutral-500 sm:inline-block dark:border-neutral-700 dark:text-neutral-400"
          >
            /
          </kbd>
        )}
      </div>

      {value.trim().length > 0 && typeof resultCount === 'number' && (
        <p className="mt-3 font-mono text-xs tabular-nums text-neutral-600 dark:text-neutral-400">
          {resultCount} {resultCount === 1 ? 'result' : 'results'} for &ldquo;{value.trim()}&rdquo;
        </p>
      )}
    </div>
  );
}
