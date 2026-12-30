import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, Search, X } from 'lucide-react';
import { categories } from '../data/categories';
import { getToolsByCategory } from '../data/tools';
import CategoryNavigation from './CategoryNavigation';
import ThemeToggle from './ThemeToggle';

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  function handleSearchClick() {
    setMobileMenuOpen(false);
    if (location.pathname === '/') {
      const input = document.getElementById('tool-search-input') as HTMLInputElement | null;
      if (input) {
        input.scrollIntoView({ behavior: 'smooth', block: 'center' });
        window.setTimeout(() => input.focus(), 120);
      }
      return;
    }
    navigate('/?focus=search');
  }

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-neutral-200 bg-white dark:border-neutral-800 dark:bg-black">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:gap-8">
        <Link
          to="/"
          className="font-display shrink-0 whitespace-nowrap text-lg font-extrabold tracking-tight text-black dark:text-white"
        >
          Overtime Tools
        </Link>

        <CategoryNavigation />

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={handleSearchClick}
            aria-label="Search tools"
            title="Search tools (/)"
            className="flex h-10 shrink-0 cursor-pointer items-center gap-2 border border-neutral-300 bg-white px-3 text-sm font-medium text-black transition-colors duration-150 hover:border-black hover:bg-black hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 dark:border-neutral-700 dark:bg-black dark:text-white dark:hover:border-white dark:hover:bg-white dark:hover:text-black"
          >
            <Search className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span className="hidden whitespace-nowrap sm:inline">Search</span>
          </button>

          <ThemeToggle />

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center border border-neutral-300 bg-white text-black transition-colors duration-150 hover:border-black hover:bg-black hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 lg:hidden dark:border-neutral-700 dark:bg-black dark:text-white dark:hover:border-white dark:hover:bg-white dark:hover:text-black"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" strokeWidth={1.75} /> : <Menu className="h-4 w-4" strokeWidth={1.75} />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="border-b border-neutral-200 bg-white lg:hidden dark:border-neutral-800 dark:bg-black">
          <nav
            aria-label="Mobile categories"
            className="max-h-[calc(100vh-4rem)] overflow-y-auto px-4 py-4 sm:px-6"
          >
            <div className="mb-3 flex items-baseline justify-between border-b border-neutral-200 pb-2 dark:border-neutral-800">
              <span className="font-display text-sm font-bold text-black dark:text-white">
                Categories
              </span>
              <span className="font-mono text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
                15
              </span>
            </div>
            <div className="grid grid-cols-1 divide-y divide-neutral-200 sm:grid-cols-2 sm:gap-x-6 sm:divide-y-0 dark:divide-neutral-800">
              {categories.map((category, index) => {
                const count = getToolsByCategory(category.id).length;
                return (
                  <Link
                    key={category.id}
                    to={category.route}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-[44px] items-center justify-between py-2.5 text-sm font-medium text-black transition-colors hover:text-neutral-600 dark:text-white dark:hover:text-neutral-300"
                  >
                    <span className="flex items-baseline gap-2.5">
                      <span className="font-mono text-[11px] tabular-nums text-neutral-400 dark:text-neutral-500">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span>{category.name}</span>
                    </span>
                    <span className="font-mono text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
                      {count}
                    </span>
                  </Link>
                );
              })}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
