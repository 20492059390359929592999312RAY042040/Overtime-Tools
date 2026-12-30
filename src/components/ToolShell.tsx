import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { categoryById, type CategoryId } from '../data/categories';

interface ToolShellProps {
  title: string;
  description: string;
  categoryId: CategoryId;
  children: ReactNode;
  maxWidthClass?: string;
}

export default function ToolShell({
  title,
  description,
  categoryId,
  children,
  maxWidthClass = 'max-w-5xl',
}: ToolShellProps) {
  const category = categoryById[categoryId];

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-white text-black dark:bg-black dark:text-white">
      <div className={`mx-auto px-4 py-10 sm:px-6 sm:py-14 ${maxWidthClass}`}>
        <div className="mb-8 border-b border-black pb-6 dark:border-white">
          <div className="mb-4 flex items-center justify-between gap-4">
            <Link
              to={category.route}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 transition-colors hover:text-black dark:text-neutral-400 dark:hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>{category.name}</span>
            </Link>
            <Link
              to="/"
              className="text-xs font-medium text-neutral-500 transition-colors hover:text-black hover:underline hover:underline-offset-4 dark:text-neutral-400 dark:hover:text-white"
            >
              All tools
            </Link>
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-black sm:text-4xl dark:text-white">
            {title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-neutral-600 sm:text-base dark:text-neutral-400">
            {description}
          </p>
        </div>

        {children}
      </div>
    </main>
  );
}
