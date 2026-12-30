import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { categories } from '../data/categories';
import { getToolsByCategory } from '../data/tools';

const featuredCategoryIds = [
  'calculators',
  'time-and-date',
  'work-and-payroll',
  'developer-tools',
];

export default function CategoryNavigation() {
  const [menuOpen, setMenuOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const location = useLocation();

  function cancelCloseTimer() {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }

  function openMenu() {
    cancelCloseTimer();
    setMenuOpen(true);
  }

  function scheduleClose() {
    cancelCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setMenuOpen(false);
    }, 120);
  }

  useEffect(() => {
    cancelCloseTimer();
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    return () => cancelCloseTimer();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [menuOpen]);

  const featured = categories.filter((c) => featuredCategoryIds.includes(c.id));

  return (
    <div ref={containerRef} className="hidden items-center gap-6 lg:flex">
      <nav aria-label="Primary categories" className="flex h-16 items-center gap-6">
        {featured.map((category) => {
          const isActive = location.pathname === category.route;
          return (
            <Link
              key={category.id}
              to={category.route}
              data-active={isActive}
              className={`nav-gradient-line whitespace-nowrap shrink-0 py-1 text-sm font-medium transition-colors duration-150 ${
                isActive
                  ? 'text-black dark:text-white'
                  : 'text-neutral-600 hover:text-black dark:text-neutral-400 dark:hover:text-white'
              }`}
            >
              {category.name}
            </Link>
          );
        })}

        <div
          className="flex h-full items-center"
          onMouseEnter={openMenu}
          onMouseLeave={scheduleClose}
        >
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-haspopup="true"
            data-open={menuOpen}
            className={`nav-gradient-line flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap py-1 text-sm font-medium transition-colors duration-150 ${
              menuOpen
                ? 'text-black dark:text-white'
                : 'text-neutral-600 hover:text-black dark:text-neutral-400 dark:hover:text-white'
            }`}
          >
            <span>Categories</span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform duration-200 ${menuOpen ? 'rotate-180' : ''}`}
              strokeWidth={1.75}
            />
          </button>

          <div
            role="menu"
            aria-hidden={!menuOpen}
            onMouseEnter={openMenu}
            onMouseLeave={scheduleClose}
            className={`fixed left-0 right-0 top-16 z-50 border-b border-neutral-200 bg-white transition-all duration-200 ease-out dark:border-neutral-800 dark:bg-black ${
              menuOpen
                ? 'pointer-events-auto translate-y-0 opacity-100'
                : 'pointer-events-none -translate-y-2 opacity-0'
            }`}
          >
            <div className="mx-auto max-w-7xl px-6 py-8">
              <div className="mb-5 flex items-baseline justify-between border-b border-neutral-200 pb-3 dark:border-neutral-800">
                <p className="font-display text-sm font-bold text-black dark:text-white">
                  All Categories
                </p>
                <span className="font-mono text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
                  15 sections
                </span>
              </div>
              <div className="grid grid-cols-3 gap-x-8 gap-y-2 xl:grid-cols-5">
                {categories.map((category, index) => {
                  const count = getToolsByCategory(category.id).length;
                  const isActive = location.pathname === category.route;
                  return (
                    <Link
                      key={category.id}
                      to={category.route}
                      role="menuitem"
                      tabIndex={menuOpen ? 0 : -1}
                      onClick={() => setMenuOpen(false)}
                      data-active={isActive}
                      className="nav-gradient-line group flex items-baseline justify-between py-2 transition-colors duration-150"
                    >
                      <span className="flex min-w-0 items-baseline gap-2.5">
                        <span className="font-mono text-[11px] tabular-nums text-neutral-400 dark:text-neutral-500">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span className="truncate text-sm font-medium text-black dark:text-white">
                          {category.name}
                        </span>
                      </span>
                      <span className="ml-2 shrink-0 font-mono text-[11px] tabular-nums text-neutral-500 dark:text-neutral-400">
                        {count}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </nav>
    </div>
  );
}
