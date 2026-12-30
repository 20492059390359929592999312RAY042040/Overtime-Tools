import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import ToolShell from '../../components/ToolShell';

const gradePoints: Record<string, number> = {
  'A+': 4.0,
  A: 4.0,
  'A-': 3.7,
  'B+': 3.3,
  B: 3.0,
  'B-': 2.7,
  'C+': 2.3,
  C: 2.0,
  'C-': 1.7,
  'D+': 1.3,
  D: 1.0,
  'D-': 0.7,
  F: 0.0,
};

interface Course {
  id: number;
  name: string;
  grade: string;
  credits: string;
}

export default function GpaCalculatorPage() {
  const [courses, setCourses] = useState<Course[]>([
    { id: 1, name: 'Calculus I', grade: 'A', credits: '4' },
    { id: 2, name: 'Composition', grade: 'A-', credits: '3' },
    { id: 3, name: 'History', grade: 'B+', credits: '3' },
  ]);

  const totalCredits = courses.reduce((sum, c) => sum + (parseFloat(c.credits) || 0), 0);
  const totalQuality = courses.reduce(
    (sum, c) => sum + (gradePoints[c.grade] ?? 0) * (parseFloat(c.credits) || 0),
    0
  );
  const gpa = totalCredits > 0 ? totalQuality / totalCredits : 0;

  function addCourse() {
    setCourses((prev) => [...prev, { id: Date.now(), name: '', grade: 'A', credits: '3' }]);
  }

  function updateCourse(id: number, patch: Partial<Course>) {
    setCourses((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  }

  function removeCourse(id: number) {
    setCourses((prev) => prev.filter((c) => c.id !== id));
  }

  const inputClass =
    'h-10 w-full border border-neutral-300 bg-white px-3 text-sm text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white';

  return (
    <ToolShell
      title="GPA Calculator"
      description="Calculate weighted semester GPA on a standard 4.0 scale."
      categoryId="education-and-learning"
      maxWidthClass="max-w-4xl"
    >
      <div className="mb-8 flex flex-wrap items-end justify-between gap-6 border-b border-black pb-6 dark:border-white">
        <div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">Weighted GPA</p>
          <p className="mt-1 font-mono text-5xl font-medium tabular-nums text-black dark:text-white">
            {gpa.toFixed(2)}
          </p>
        </div>
        <div className="flex gap-8 text-sm">
          <div>
            <span className="block text-xs text-neutral-500 dark:text-neutral-400">Total credits</span>
            <span className="font-mono text-lg tabular-nums text-black dark:text-white">{totalCredits}</span>
          </div>
          <div>
            <span className="block text-xs text-neutral-500 dark:text-neutral-400">Quality points</span>
            <span className="font-mono text-lg tabular-nums text-black dark:text-white">{totalQuality.toFixed(2)}</span>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {courses.map((course) => (
          <div key={course.id} className="grid grid-cols-12 items-center gap-2">
            <input
              type="text"
              placeholder="Course name"
              value={course.name}
              onChange={(e) => updateCourse(course.id, { name: e.target.value })}
              className={`${inputClass} col-span-5 sm:col-span-6`}
            />
            <select
              value={course.grade}
              onChange={(e) => updateCourse(course.id, { grade: e.target.value })}
              aria-label="Grade"
              className={`${inputClass} col-span-3 font-mono`}
            >
              {Object.keys(gradePoints).map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
            <input
              type="number"
              min={0}
              step="0.5"
              placeholder="Credits"
              value={course.credits}
              onChange={(e) => updateCourse(course.id, { credits: e.target.value })}
              aria-label="Credits"
              className={`${inputClass} col-span-3 font-mono tabular-nums sm:col-span-2`}
            />
            <button
              type="button"
              onClick={() => removeCourse(course.id)}
              aria-label="Remove course"
              className="col-span-1 flex h-10 cursor-pointer items-center justify-center border border-neutral-300 text-neutral-500 hover:border-black hover:text-black dark:border-neutral-700 dark:hover:border-white dark:hover:text-white"
            >
              <Trash2 className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={addCourse}
        className="mt-5 cursor-pointer border border-black bg-black px-5 py-2.5 text-xs font-semibold text-white hover:bg-neutral-800 dark:border-white dark:bg-white dark:text-black dark:hover:bg-neutral-200"
      >
        + Add course
      </button>
    </ToolShell>
  );
}
