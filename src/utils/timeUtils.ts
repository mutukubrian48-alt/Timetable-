/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DayOfWeek, ClassSession } from '../types';

/**
 * Parses a "HH:MM" string into total minutes from start of day (0 to 1439)
 */
export function parseTimeToMinutes(timeStr: string): number {
  const [hours, minutes] = timeStr.split(':').map(Number);
  if (isNaN(hours) || isNaN(minutes)) return 0;
  return hours * 60 + minutes;
}

/**
 * Formats standard minutes value back to "HH:MM" 24h format
 */
export function formatMinutesToTime(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60) % 24;
  const minutes = Math.floor(totalMinutes % 60);
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

/**
 * Maps Javascript Date.getDay() (0=Sunday, 1=Monday, etc) to DayOfWeek
 */
export function getCurrentDayName(date: Date): DayOfWeek {
  const days: DayOfWeek[] = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday'
  ];
  return days[date.getDay()];
}

/**
 * Checks if a class starts soon relative to current day and hour
 * Returns minutes remaining if it falls within the warning minutes window (e.g. 60 mins), otherwise -1
 */
export function minutesUntilClass(
  session: ClassSession,
  currentDay: DayOfWeek,
  currentMinutes: number
): number {
  if (session.day !== currentDay) {
    return -1; // Different day
  }

  const sessionStartMinutes = parseTimeToMinutes(session.startTime);
  const diff = sessionStartMinutes - currentMinutes;

  return diff; // positive means in the future, negative means already started or passed
}

/**
 * Sample initial classes to prevent a cold blank page for the user
 */
export const SAMPLE_CLASSES: ClassSession[] = [
  {
    id: 'sample-1',
    name: 'Introduction to Computer Science',
    day: 'Monday',
    startTime: '09:00',
    endTime: '10:30',
    location: 'Turing Hall, Room 101',
    instructor: 'Dr. Grace Hopper',
    color: 'indigo'
  },
  {
    id: 'sample-2',
    name: 'Calculus II',
    day: 'Monday',
    startTime: '11:00',
    endTime: '12:30',
    location: 'Math Block, Room 304',
    instructor: 'Prof. Leibniz',
    color: 'emerald'
  },
  {
    id: 'sample-3',
    name: 'Database Management Systems',
    day: 'Tuesday',
    startTime: '10:00',
    endTime: '11:30',
    location: 'Lab C',
    instructor: 'Dr. Codd',
    color: 'sky'
  },
  {
    id: 'sample-4',
    name: 'Software Engineering Workshop',
    day: 'Wednesday',
    startTime: '13:00',
    endTime: '15:00',
    location: 'Innovation Hub',
    instructor: 'Dr. Margaret Hamilton',
    color: 'purple'
  },
  {
    id: 'sample-5',
    name: 'Digital Logic Design',
    day: 'Thursday',
    startTime: '14:00',
    endTime: '16:00',
    location: 'Hardware Lab',
    instructor: 'Prof. Claude Shannon',
    color: 'amber'
  },
  {
    id: 'sample-6',
    name: 'Artificial Intelligence Seminar',
    day: 'Friday',
    startTime: '15:30',
    endTime: '17:00',
    location: 'AI Arena, Hall 3',
    instructor: 'Dr. Alan Turing',
    color: 'rose'
  }
];

// Color mapping helper for visual classes
export const COLOR_MAPS: Record<string, { bg: string; text: string; border: string; accent: string; ring: string }> = {
  indigo: {
    bg: 'bg-indigo-50 dark:bg-indigo-950/30',
    text: 'text-indigo-700 dark:text-indigo-300',
    border: 'border-indigo-200 dark:border-indigo-900',
    accent: 'bg-indigo-600',
    ring: 'focus:ring-indigo-500'
  },
  emerald: {
    bg: 'bg-emerald-50 dark:bg-emerald-950/30',
    text: 'text-emerald-700 dark:text-emerald-300',
    border: 'border-emerald-200 dark:border-emerald-900',
    accent: 'bg-emerald-600',
    ring: 'focus:ring-emerald-500'
  },
  sky: {
    bg: 'bg-sky-50 dark:bg-sky-950/30',
    text: 'text-sky-700 dark:text-sky-300',
    border: 'border-sky-200 dark:border-sky-900',
    accent: 'bg-sky-600',
    ring: 'focus:ring-sky-500'
  },
  purple: {
    bg: 'bg-purple-50 dark:bg-purple-950/30',
    text: 'text-purple-700 dark:text-purple-300',
    border: 'border-purple-200 dark:border-purple-900',
    accent: 'bg-purple-600',
    ring: 'focus:ring-purple-500'
  },
  amber: {
    bg: 'bg-amber-50 dark:bg-amber-950/30',
    text: 'text-amber-700 dark:text-amber-300',
    border: 'border-amber-200 dark:border-amber-900',
    accent: 'bg-amber-600',
    ring: 'focus:ring-amber-500'
  },
  rose: {
    bg: 'bg-rose-50 dark:bg-rose-950/30',
    text: 'text-rose-700 dark:text-rose-300',
    border: 'border-rose-200 dark:border-rose-900',
    accent: 'bg-rose-600',
    ring: 'focus:ring-rose-500'
  },
  slate: {
    bg: 'bg-slate-50 dark:bg-slate-900/40',
    text: 'text-slate-700 dark:text-slate-300',
    border: 'border-slate-250 dark:border-slate-850',
    accent: 'bg-slate-600',
    ring: 'focus:ring-slate-500'
  }
};
