import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-neutral-200 bg-white dark:border-neutral-800 dark:bg-black">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Link
              to="/"
              className="font-display text-3xl font-extrabold tracking-tight text-black sm:text-4xl dark:text-white"
            >
              Overtime Tools
            </Link>
            <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
              Find it. Click it. Use it.
            </p>
          </div>

          <div className="flex flex-col gap-1 text-sm text-neutral-600 sm:items-end dark:text-neutral-400">
            <p className="font-medium text-black dark:text-white">Metrivox Studios</p>
            <p>Free utilities. No subscriptions, no accounts.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
