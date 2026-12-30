import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { categoryById } from '../data/categories';
import type { ToolItem } from '../data/tools';

interface ToolCardProps {
  tool: ToolItem;
  displayName?: string;
  compact?: boolean;
}

export default function ToolCard({ tool, displayName, compact = false }: ToolCardProps) {
  const Icon = tool.icon;
  const label = displayName ?? tool.name;
  const categoryLabel = tool.categories.map((id) => categoryById[id].name).join(' · ');

  return (
    <Link
      to={tool.route}
      className={`group flex h-full flex-col justify-between bg-white text-black transition-colors duration-150 hover:bg-neutral-50 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-black dark:bg-black dark:text-white dark:hover:bg-neutral-950 dark:focus-visible:outline-white ${
        compact ? 'p-4' : 'p-5'
      }`}
    >
      <div>
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center border border-neutral-200 bg-neutral-50 text-black transition-colors duration-150 group-hover:border-black group-hover:bg-black group-hover:text-white dark:border-neutral-800 dark:bg-neutral-950 dark:text-white dark:group-hover:border-white dark:group-hover:bg-white dark:group-hover:text-black">
            <Icon className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <ArrowUpRight
            className="h-4 w-4 shrink-0 text-neutral-400 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-black dark:text-neutral-600 dark:group-hover:text-white"
            strokeWidth={1.75}
          />
        </div>

        <h3 className="font-display text-base font-bold leading-snug tracking-tight text-black dark:text-white">
          {label}
        </h3>

        {!compact && (
          <p className="mt-1.5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
            {tool.description}
          </p>
        )}
      </div>

      <p className="mt-4 truncate text-xs text-neutral-500 dark:text-neutral-500">
        {categoryLabel}
      </p>
    </Link>
  );
}
