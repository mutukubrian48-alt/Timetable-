/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type DayOfWeek = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';

export const DAYS_OF_WEEK: DayOfWeek[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday'
];

export interface ClassSession {
  id: string;
  name: string;
  day: DayOfWeek;
  startTime: string; // "HH:MM" 24h format
  endTime: string;   // "HH:MM" 24h format
  location?: string;
  instructor?: string;
  color: string; // tailwind color prefix like 'indigo', 'amber' etc.
}

export interface UpcomingAlert {
  id: string;
  classSession: ClassSession;
  minutesRemaining: number;
  dismissed: boolean;
  alertTime: string; // ISO string when it was triggered/registered
}
