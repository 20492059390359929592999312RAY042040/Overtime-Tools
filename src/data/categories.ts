import type { LucideIcon } from 'lucide-react';
import {
  Briefcase,
  Calculator,
  Clock,
  Code2,
  FileText,
  FlaskConical,
  GraduationCap,
  Home,
  LayoutGrid,
  Music,
  Palette,
  Shuffle,
  Sigma,
  Trophy,
  Type,
} from 'lucide-react';

export type CategoryId =
  | 'calculators'
  | 'time-and-date'
  | 'work-and-payroll'
  | 'math-and-science'
  | 'text-and-productivity'
  | 'audio-and-music'
  | 'color-and-design'
  | 'developer-tools'
  | 'files-and-documents'
  | 'everyday-life'
  | 'education-and-learning'
  | 'generators-and-randomizers'
  | 'sports-and-recreation'
  | 'business-and-organization'
  | 'the-lab';

export interface CategoryItem {
  id: CategoryId;
  name: string;
  route: string;
  description: string;
  icon: LucideIcon;
}

export const categories: CategoryItem[] = [
  {
    id: 'calculators',
    name: 'Calculators',
    route: '/calculators',
    description: 'Basic, scientific, graphing, percentage, fraction, and average math.',
    icon: Calculator,
  },
  {
    id: 'time-and-date',
    name: 'Time & Date',
    route: '/time-and-date',
    description: 'World clocks, time zones, date spans, timers, stopwatches, and beats.',
    icon: Clock,
  },
  {
    id: 'work-and-payroll',
    name: 'Work & Payroll',
    route: '/work-and-payroll',
    description: 'Paychecks, overtime pay, salary conversions, timecards, tips, and commission.',
    icon: Briefcase,
  },
  {
    id: 'math-and-science',
    name: 'Math & Science',
    route: '/math-and-science',
    description: 'Unit conversions, temperature, distance, weight, speed, and Ohm’s Law.',
    icon: Sigma,
  },
  {
    id: 'text-and-productivity',
    name: 'Text & Productivity',
    route: '/text-and-productivity',
    description: 'Word counts, case conversion, text cleanup, checklists, and random numbers.',
    icon: Type,
  },
  {
    id: 'audio-and-music',
    name: 'Audio & Music',
    route: '/audio-and-music',
    description: 'Metronome, tone generation, BPM tapping, drum patterns, and white noise.',
    icon: Music,
  },
  {
    id: 'color-and-design',
    name: 'Color & Design',
    route: '/color-and-design',
    description: 'Pickers, HEX/RGB conversion, palettes, gradients, and contrast checks.',
    icon: Palette,
  },
  {
    id: 'developer-tools',
    name: 'Developer Tools',
    route: '/developer-tools',
    description: 'JSON formatting and validation, Base64, URL encoding, QR codes, and UUIDs.',
    icon: Code2,
  },
  {
    id: 'files-and-documents',
    name: 'Files & Documents',
    route: '/files-and-documents',
    description: 'Image resizing and conversion, PDF merging and splitting, and CSV to JSON.',
    icon: FileText,
  },
  {
    id: 'everyday-life',
    name: 'Everyday Life',
    route: '/everyday-life',
    description: 'Discounts, sales tax, fuel cost, recipes, bill splitting, and savings.',
    icon: Home,
  },
  {
    id: 'education-and-learning',
    name: 'Education & Learning',
    route: '/education-and-learning',
    description: 'GPA, course grades, finals planning, typing speed, and study timers.',
    icon: GraduationCap,
  },
  {
    id: 'generators-and-randomizers',
    name: 'Generators & Randomizers',
    route: '/generators-and-randomizers',
    description: 'Random names, teams, pickers, dice, coin flips, and spinning wheels.',
    icon: Shuffle,
  },
  {
    id: 'sports-and-recreation',
    name: 'Sports & Recreation',
    route: '/sports-and-recreation',
    description: 'Scoreboards, game clocks, brackets, running pace, and team rosters.',
    icon: Trophy,
  },
  {
    id: 'business-and-organization',
    name: 'Business & Organization',
    route: '/business-and-organization',
    description: 'Invoices, meeting agendas, timelines, expenses, and shift schedules.',
    icon: LayoutGrid,
  },
  {
    id: 'the-lab',
    name: 'The Lab',
    route: '/the-lab',
    description: 'Reaction tests, memory challenges, orbits, gravity, and sound visuals.',
    icon: FlaskConical,
  },
];

export const categoryById: Record<CategoryId, CategoryItem> = categories.reduce(
  (acc, category) => {
    acc[category.id] = category;
    return acc;
  },
  {} as Record<CategoryId, CategoryItem>
);
