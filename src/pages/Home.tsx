import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import Footer from '../components/Footer';
import SearchBar from '../components/SearchBar';
import { categories, categoryById, type CategoryId } from '../data/categories';
import { getPopularTools, getToolsByCategory, tools } from '../data/tools';

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<CategoryId>('calculators');

  const shouldFocusSearch = searchParams.get('focus') === 'search';

  useEffect(() => {
    if (shouldFocusSearch) {
      const next = new URLSearchParams(searchParams);
      next.delete('focus');
      setSearchParams(next, { replace: true });
    }
  }, [shouldFocusSearch, searchParams, setSearchParams]);

  const popularTools = useMemo(() => getPopularTools(), []);

  const filteredTools = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return [];
    const tokens = trimmed.split(/\s+/);

    return tools.filter((tool) => {
      const categoryNames = tool.categories.map((id) => categoryById[id].name).join(' ');
      const haystack = [
        tool.name,
        tool.popularLabel ?? '',
        tool.description,
        categoryNames,
        tool.keywords.join(' '),
      ]
        .join(' ')
        .toLowerCase();

      return tokens.every((token) => haystack.includes(token));
    });
  }, [query]);

  const isSearching = query.trim().length > 0;
  const selectedCategoryIndex = categories.findIndex((c) => c.id === selectedCategoryId);
  const selectedCategory = categories[selectedCategoryIndex] ?? categories[0];
  const selectedCategoryTools = useMemo(
    () => getToolsByCategory(selectedCategory.id),
    [selectedCategory.id]
  );

  const quickJumpIds = ['metronome', 'stopwatch', 'paycheck-calculator', 'unit-converter'];
  const quickJumps = useMemo(
    () =>
      quickJumpIds
        .map((id) => tools.find((t) => t.id === id))
        .filter((t): t is NonNullable<typeof t> => Boolean(t)),
    []
  );

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-white text-black dark:bg-black dark:text-white">
      <main>
        {/* Asymmetric Split Masthead: Command Search Left + Popular Tools Ledger Right */}
        <section className="border-b border-neutral-200 dark:border-neutral-800">
          <div className="mx-auto grid max-w-7xl grid-cols-1 lg:grid-cols-12">
            {/* Left Workspace Column */}
            <div className="flex flex-col justify-between px-4 py-12 sm:px-6 sm:py-16 lg:col-span-7 lg:border-r lg:border-neutral-200 lg:py-20 lg:pr-12 dark:lg:border-neutral-800">
              <div>
                <h1
                  className="font-display text-4xl font-extrabold leading-[1.03] tracking-tight text-black sm:text-6xl lg:text-[4.25rem] dark:text-white"
                  style={{ textWrap: 'balance' }}
                >
                  What do you need to do?
                </h1>

                <div className="mt-10 sm:mt-12">
                  <SearchBar
                    value={query}
                    onChange={setQuery}
                    resultCount={isSearching ? filteredTools.length : undefined}
                    autoFocus={shouldFocusSearch}
                  />
                </div>

                {/* Live Search Results Ledger */}
                {isSearching ? (
                  <div className="mt-6">
                    {filteredTools.length > 0 ? (
                      <div className="divide-y divide-neutral-200 border-b border-neutral-200 dark:divide-neutral-800 dark:border-neutral-800">
                        {filteredTools.map((tool) => {
                          const Icon = tool.icon;
                          const primaryCategory = categoryById[tool.categories[0]].name;
                          return (
                            <Link
                              key={tool.id}
                              to={tool.route}
                              className="group flex items-center justify-between gap-4 py-3.5 transition-colors hover:bg-neutral-50 sm:px-2 dark:hover:bg-neutral-950"
                            >
                              <div className="flex min-w-0 items-center gap-3.5">
                                <Icon
                                  className="h-4 w-4 shrink-0 text-neutral-500 transition-colors group-hover:text-black dark:text-neutral-500 dark:group-hover:text-white"
                                  strokeWidth={1.75}
                                />
                                <div className="min-w-0">
                                  <p className="truncate font-display text-sm font-bold text-black dark:text-white">
                                    {tool.name}
                                  </p>
                                  <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">
                                    {tool.description}
                                  </p>
                                </div>
                              </div>
                              <div className="flex shrink-0 items-center gap-3">
                                <span className="hidden text-xs text-neutral-500 sm:inline dark:text-neutral-400">
                                  {primaryCategory}
                                </span>
                                <ArrowUpRight
                                  className="h-4 w-4 text-neutral-400 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-black dark:text-neutral-600 dark:group-hover:text-white"
                                  strokeWidth={1.75}
                                />
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="py-10">
                        <p className="font-display text-base font-bold text-black dark:text-white">
                          Nothing matched &ldquo;{query.trim()}&rdquo;.
                        </p>
                        <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                          Try another keyword, or pick a category from the index below.
                        </p>
                        <button
                          type="button"
                          onClick={() => setQuery('')}
                          className="mt-4 cursor-pointer border-b border-black pb-0.5 text-sm font-medium text-black transition-opacity hover:opacity-60 dark:border-white dark:text-white"
                        >
                          Clear search
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                    <span className="text-neutral-500 dark:text-neutral-400">Quick launch:</span>
                    {quickJumps.map((tool) => (
                      <Link
                        key={tool.id}
                        to={tool.route}
                        className="font-medium text-black underline decoration-neutral-300 underline-offset-4 transition-colors hover:decoration-black dark:text-white dark:decoration-neutral-700 dark:hover:decoration-white"
                      >
                        {tool.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Quiet Editorial Colophon Line */}
              <div className="mt-14 flex flex-wrap items-baseline gap-x-3 gap-y-1 border-t border-neutral-200 pt-5 text-xs text-neutral-500 tabular-nums lg:mt-20 dark:border-neutral-800 dark:text-neutral-400">
                <span className="font-medium text-black dark:text-white">Metrivox Studios</span>
                <span aria-hidden="true">/</span>
                <span>Find it. Click it. Use it.</span>
                <span aria-hidden="true">/</span>
                <span>{tools.length} free tools in {categories.length} sections</span>
              </div>
            </div>

            {/* Right Column: Popular Tools Numbered Ledger */}
            <div className="border-t border-neutral-200 bg-neutral-50/70 px-4 py-10 sm:px-6 lg:col-span-5 lg:border-t-0 lg:py-12 lg:pl-10 dark:border-neutral-800 dark:bg-neutral-950/70">
              <div className="mb-4 flex items-baseline justify-between border-b border-black pb-3 dark:border-white">
                <h2 className="font-display text-sm font-bold tracking-tight text-black dark:text-white">
                  Popular tools
                </h2>
                <span className="font-mono text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
                  01—10
                </span>
              </div>

              <ol className="divide-y divide-neutral-200 dark:divide-neutral-800">
                {popularTools.map((tool, index) => {
                  const label = tool.popularLabel ?? tool.name;
                  const categoryName = categoryById[tool.categories[0]].name;

                  return (
                    <li key={tool.id}>
                      <Link
                        to={tool.route}
                        className="group flex min-h-[48px] items-center justify-between gap-4 py-2.5 transition-colors duration-150 hover:pl-1.5"
                      >
                        <div className="flex min-w-0 items-baseline gap-4">
                          <span className="w-6 shrink-0 font-mono text-xs tabular-nums text-neutral-400 transition-colors group-hover:text-black dark:text-neutral-500 dark:group-hover:text-white">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <span className="truncate font-display text-[15px] font-bold tracking-tight text-black dark:text-white">
                            {label}
                          </span>
                        </div>
                        <div className="flex shrink-0 items-center gap-3">
                          <span className="hidden text-xs text-neutral-500 sm:inline dark:text-neutral-400">
                            {categoryName}
                          </span>
                          <ArrowRight
                            className="h-3.5 w-3.5 text-neutral-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-black dark:text-neutral-600 dark:group-hover:text-white"
                            strokeWidth={2}
                          />
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </section>

        {/* Interactive Two-Pane Category Explorer */}
        <section className="border-b border-neutral-200 dark:border-neutral-800">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
            <div className="mb-10 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-black sm:text-3xl dark:text-white">
                Browse categories
              </h2>
              <p className="font-mono text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
                Select a section to inspect its tools
              </p>
            </div>

            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-0">
              {/* Left Rail: 01–15 Selector */}
              <div
                role="tablist"
                aria-label="Browse categories"
                className="divide-y divide-neutral-200 border-b border-t border-neutral-200 lg:col-span-4 lg:border-r dark:divide-neutral-800 dark:border-neutral-800"
              >
                {categories.map((category, index) => {
                  const count = getToolsByCategory(category.id).length;
                  const isActive = category.id === selectedCategory.id;

                  return (
                    <button
                      key={category.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onMouseEnter={() => setSelectedCategoryId(category.id)}
                      onFocus={() => setSelectedCategoryId(category.id)}
                      onClick={() => setSelectedCategoryId(category.id)}
                      className={`flex w-full cursor-pointer items-center justify-between gap-3 px-3 py-3 text-left transition-colors duration-150 ${
                        isActive
                          ? 'bg-black text-white dark:bg-white dark:text-black'
                          : 'bg-white text-black hover:bg-neutral-100 dark:bg-black dark:text-white dark:hover:bg-neutral-900'
                      }`}
                    >
                      <span className="flex min-w-0 items-baseline gap-3">
                        <span
                          className={`w-6 shrink-0 font-mono text-xs tabular-nums ${
                            isActive
                              ? 'text-neutral-300 dark:text-neutral-600'
                              : 'text-neutral-400 dark:text-neutral-500'
                          }`}
                        >
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span className="truncate text-sm font-semibold">
                          {category.name}
                        </span>
                      </span>
                      <span
                        className={`shrink-0 font-mono text-xs tabular-nums ${
                          isActive
                            ? 'text-neutral-300 dark:text-neutral-600'
                            : 'text-neutral-500 dark:text-neutral-400'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Right Specimen Sheet: Selected Category Details + Tools */}
              <div className="flex flex-col justify-between lg:col-span-8 lg:pl-12">
                <div>
                  <div className="flex items-start justify-between gap-6 border-b border-black pb-6 dark:border-white">
                    <div>
                      <span className="font-mono text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
                        Section {String(selectedCategoryIndex + 1).padStart(2, '0')} of{' '}
                        {String(categories.length).padStart(2, '0')}
                      </span>
                      <h3 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-black sm:text-4xl dark:text-white">
                        {selectedCategory.name}
                      </h3>
                      <p className="mt-2 max-w-xl text-sm leading-relaxed text-neutral-600 sm:text-base dark:text-neutral-400">
                        {selectedCategory.description}
                      </p>
                    </div>
                    <span
                      aria-hidden="true"
                      className="hidden select-none font-display text-6xl font-extrabold leading-none tracking-tighter text-neutral-200 sm:block lg:text-7xl dark:text-neutral-800"
                    >
                      {String(selectedCategoryIndex + 1).padStart(2, '0')}
                    </span>
                  </div>

                  <div className="divide-y divide-neutral-200 border-b border-neutral-200 dark:divide-neutral-800 dark:border-neutral-800">
                    {selectedCategoryTools.map((tool) => {
                      const Icon = tool.icon;
                      return (
                        <Link
                          key={`${selectedCategory.id}-${tool.id}`}
                          to={tool.route}
                          className="group flex items-start justify-between gap-4 py-4 transition-colors duration-150 hover:pl-1.5"
                        >
                          <div className="flex min-w-0 items-start gap-3.5">
                            <Icon
                              className="mt-0.5 h-4 w-4 shrink-0 text-neutral-500 transition-colors group-hover:text-black dark:text-neutral-500 dark:group-hover:text-white"
                              strokeWidth={1.75}
                            />
                            <div className="min-w-0">
                              <p className="font-display text-base font-bold tracking-tight text-black dark:text-white">
                                {tool.name}
                              </p>
                              <p className="mt-0.5 text-sm text-neutral-600 dark:text-neutral-400">
                                {tool.description}
                              </p>
                            </div>
                          </div>
                          <ArrowUpRight
                            className="mt-1 h-4 w-4 shrink-0 text-neutral-400 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-black dark:text-neutral-600 dark:group-hover:text-white"
                            strokeWidth={1.75}
                          />
                        </Link>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between">
                  <span className="font-mono text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
                    {selectedCategoryTools.length}{' '}
                    {selectedCategoryTools.length === 1 ? 'tool' : 'tools'} in{' '}
                    {selectedCategory.name}
                  </span>
                  <Link
                    to={selectedCategory.route}
                    className="group inline-flex items-center gap-1.5 text-sm font-semibold text-black underline underline-offset-4 transition-opacity hover:opacity-70 dark:text-white"
                  >
                    <span>Open category page</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                      strokeWidth={2}
                    />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Broadsheet Reference Index: Complete 15-Category Directory */}
        <section className="bg-neutral-50 dark:bg-neutral-950">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
            <div className="mb-10 flex items-baseline justify-between border-b border-black pb-4 dark:border-white">
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-black sm:text-3xl dark:text-white">
                Complete index
              </h2>
              <span className="font-mono text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
                {categories.length} sections · {tools.length} tools
              </span>
            </div>

            <div className="grid grid-cols-1 gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {categories.map((category, index) => {
                const categoryTools = getToolsByCategory(category.id);
                return (
                  <div key={category.id} className="min-w-0">
                    <Link
                      to={category.route}
                      className="group mb-3 flex items-baseline justify-between border-b border-neutral-300 pb-2 transition-colors hover:border-black dark:border-neutral-700 dark:hover:border-white"
                    >
                      <span className="truncate font-display text-sm font-bold text-black dark:text-white">
                        {category.name}
                      </span>
                      <span className="ml-2 shrink-0 font-mono text-[11px] tabular-nums text-neutral-400 group-hover:text-black dark:text-neutral-500 dark:group-hover:text-white">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                    </Link>

                    <ul className="space-y-1.5">
                      {categoryTools.map((tool) => (
                        <li key={`${category.id}-${tool.id}`}>
                          <Link
                            to={tool.route}
                            className="block py-0.5 text-sm text-neutral-700 transition-colors hover:text-black hover:underline hover:underline-offset-4 dark:text-neutral-300 dark:hover:text-white"
                          >
                            {tool.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
