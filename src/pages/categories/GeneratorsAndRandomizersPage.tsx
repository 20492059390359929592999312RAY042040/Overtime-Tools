import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import ToolCard from '../../components/ToolCard';
import { categoryById } from '../../data/categories';
import { getToolsByCategory } from '../../data/tools';

export default function GeneratorsAndRandomizersPage() {
  const category = categoryById['generators-and-randomizers'];
  const categoryTools = getToolsByCategory('generators-and-randomizers');

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-white text-black dark:bg-black dark:text-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="mb-10 border-b border-black pb-6 dark:border-white">
          <div className="mb-4 flex items-center justify-between gap-4">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 transition-colors hover:text-black dark:text-neutral-400 dark:hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>All tools</span>
            </Link>
            <span className="font-mono text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
              {categoryTools.length} tools
            </span>
          </div>

          <h1 className="font-display text-3xl font-extrabold tracking-tight text-black sm:text-4xl dark:text-white">
            {category.name}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-neutral-600 sm:text-base dark:text-neutral-400">
            {category.description}
          </p>
        </div>

        <div className="grid grid-cols-1 border-l border-t border-neutral-200 sm:grid-cols-2 lg:grid-cols-3 dark:border-neutral-800">
          {categoryTools.map((tool) => (
            <div
              key={tool.id}
              className="border-b border-r border-neutral-200 dark:border-neutral-800"
            >
              <ToolCard tool={tool} />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

