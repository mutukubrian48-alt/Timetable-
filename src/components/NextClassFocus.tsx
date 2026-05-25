/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ClassSession, DayOfWeek } from '../types';
import { parseTimeToMinutes, COLOR_MAPS, formatMinutesToTime } from '../utils/timeUtils';
import { MapPin, User, GraduationCap, ChevronRight, Activity, CalendarDays, Clock } from 'lucide-react';

interface NextClassFocusProps {
  classes: ClassSession[];
  currentDay: DayOfWeek;
  currentMinutes: number; // minutes from start of day (0-1439)
}

export default function NextClassFocus({ classes, currentDay, currentMinutes }: NextClassFocusProps) {
  
  // Find currently active or next class
  const getFocusClass = (): { session: ClassSession; type: 'live' | 'upcoming'; remainingMins: number } | null => {
    if (classes.length === 0) return null;

    // Check for ongoing live class first
    for (const session of classes) {
      if (session.day === currentDay) {
        const start = parseTimeToMinutes(session.startTime);
        const end = parseTimeToMinutes(session.endTime);
        if (currentMinutes >= start && currentMinutes < end) {
          return { session, type: 'live', remainingMins: 0 };
        }
      }
    }

    // Now look for next upcoming class today
    const upcomingToday = classes
      .filter((c) => c.day === currentDay && parseTimeToMinutes(c.startTime) > currentMinutes)
      .sort((a, b) => parseTimeToMinutes(a.startTime) - parseTimeToMinutes(b.startTime));

    if (upcomingToday.length > 0) {
      const nextSim = upcomingToday[0];
      const diff = parseTimeToMinutes(nextSim.startTime) - currentMinutes;
      return { session: nextSim, type: 'upcoming', remainingMins: diff };
    }

    // Find first class of the upcoming days (looping 7 weekdays)
    const daysOrdered: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const currentDayIdx = daysOrdered.indexOf(currentDay);

    for (let i = 1; i <= 7; i++) {
      const loopDay = daysOrdered[(currentDayIdx + i) % 7];
      const dayClasses = classes
        .filter((c) => c.day === loopDay)
        .sort((a, b) => parseTimeToMinutes(a.startTime) - parseTimeToMinutes(b.startTime));

      if (dayClasses.length > 0) {
        const session = dayClasses[0];
        // Calculate remaining minutes across days
        const daysDiff = i;
        const totalMinutesDiff = daysDiff * 24 * 60 + parseTimeToMinutes(session.startTime) - currentMinutes;
        return { session, type: 'upcoming', remainingMins: totalMinutesDiff };
      }
    }

    return null;
  };

  const focusData = getFocusClass();

  if (!focusData) {
    return (
      <div id="no-focus-class-card" className="bg-white rounded-3xl border-2 border-slate-200 p-8 shadow-sm flex flex-col justify-between relative overflow-hidden min-h-[340px] h-full">
        <div className="absolute top-0 right-0 p-6 text-slate-200">
          <GraduationCap className="h-16 w-16 stroke-[1.2]" />
        </div>
        <div>
          <span className="px-3 py-1 bg-slate-100 text-slate-500 text-[10px] font-extrabold rounded-full uppercase tracking-widest mb-4 inline-block">
            Timetable Scope Empty
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-800 tracking-tight leading-tight mt-1">
            Welcome to ChronoClass
          </h2>
          <p className="text-sm text-slate-400 mt-2 max-w-sm">
            Fill your timetable using the panel on the left to activate our automatic smart 1-hour alarm countdowns.
          </p>
        </div>
        
        <div className="mt-8 p-4 bg-indigo-50/50 border border-indigo-100 rounded-2xl flex items-center gap-3">
          <div className="h-2 w-2 rounded-full bg-indigo-650 animate-ping" />
          <p className="text-xs text-indigo-800 font-semibold">
            Armed: Pop-ups will automatically alert you 1 hour before scheduled entries.
          </p>
        </div>
      </div>
    );
  }

  const { session, type, remainingMins } = focusData;
  const isLive = type === 'live';
  const colorSpec = COLOR_MAPS[session.color] || COLOR_MAPS.indigo;

  // Formatting hours & minutes remaining
  const formatRemaining = (mins: number) => {
    if (mins >= 1440) {
      const days = Math.floor(mins / 1440);
      const hrs = Math.round((mins % 1440) / 60);
      return `In ${days} day${days > 1 ? 's' : ''} ${hrs > 0 ? `& ${hrs} hr${hrs > 1 ? 's' : ''}` : ''}`;
    }
    if (mins >= 60) {
      const hrs = Math.floor(mins / 60);
      const rem = mins % 60;
      return `In ${hrs} hr${hrs > 1 ? 's' : ''} ${rem > 0 ? `& ${rem} min${rem > 1 ? 's' : ''}` : ''}`;
    }
    return `In ${mins} Minute${mins > 1 ? 's' : ''}`;
  };

  return (
    <div id="next-focus-class-card" className="bg-white rounded-3xl border-2 border-slate-200 p-8 shadow-sm flex flex-col justify-between relative overflow-hidden min-h-[340px] h-full transition hover:border-slate-300">
      
      {/* Absolute status blinker/ping */}
      <div className="absolute top-0 right-0 p-6">
        <span className="flex h-3.5 w-3.5">
          <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isLive ? 'bg-emerald-400' : 'bg-orange-400'}`}></span>
          <span className={`relative inline-flex rounded-full h-3.5 w-3.5 ${isLive ? 'bg-emerald-500' : 'bg-orange-500'}`}></span>
        </span>
      </div>

      <div>
        <span className={`px-3 py-1 text-[10px] font-extrabold rounded-full uppercase tracking-wider mb-4 inline-block shadow-xs border ${
          isLive 
            ? 'bg-emerald-100 text-emerald-800 border-emerald-200/50' 
            : 'bg-orange-100 text-orange-850 border-orange-200/50'
        }`}>
          {isLive ? 'Ongoing Class' : 'Upcoming Session'}
        </span>
        
        <h2 id="focus-session-name" className="text-3xl sm:text-4.5xl font-black text-slate-800 mt-1.5 tracking-tight leading-tight">
          {session.name}
        </h2>
        
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 mt-3 text-slate-505 text-sm font-semibold">
          {session.location && (
            <span className="flex items-center gap-1">
              <MapPin className="h-4 w-4 text-slate-400" />
              {session.location}
            </span>
          )}
          {session.instructor && (
            <span className="flex items-center gap-1">
              <User className="h-4 w-4 text-slate-400" />
              {session.instructor}
            </span>
          )}
        </div>
      </div>
      
      {/* Visual statistics alignment block */}
      <div className="flex flex-col sm:flex-row items-stretch gap-4 mt-6">
        <div className="bg-indigo-50/70 border border-indigo-100 rounded-2xl p-4 flex-1">
          <p className="text-[10px] font-extrabold text-indigo-400 uppercase flex items-center gap-1 tracking-wider">
            <Clock className="h-3 w-3" /> Scheduled Start
          </p>
          <p className="text-2xl font-black text-indigo-700 tracking-tight mt-1 font-mono">
            {session.startTime}
          </p>
          <span className="text-[10px] font-bold text-indigo-500 uppercase mt-0.5 inline-block">
            {session.day}s • {session.startTime} - {session.endTime}
          </span>
        </div>
        
        <div className={`rounded-2xl p-4 flex-1 border ${
          isLive 
            ? 'bg-emerald-50 border-emerald-100 text-emerald-800' 
            : 'bg-slate-50 border-slate-100 text-slate-800'
        }`}>
          <p className="text-[10px] font-extrabold uppercase flex items-center gap-1 tracking-wider text-slate-400">
            <Activity className="h-3 w-3" /> {isLive ? 'Status Alert' : 'Countdown'}
          </p>
          <p className="text-2xl font-black tracking-tight mt-1">
            {isLive ? 'Live Now' : formatRemaining(remainingMins)}
          </p>
          <span className="text-[10px] font-bold text-slate-500 uppercase mt-0.5 inline-block">
            {isLive ? 'Class is presently in progress' : `Smart alert triggers within 1 hr`}
          </span>
        </div>
      </div>
      
      <div className="mt-5 p-3.5 bg-slate-50 border border-slate-205 rounded-xl text-[11px] text-slate-600 flex items-center gap-1.5 leading-snug">
        <span className="h-2 w-2 rounded-full bg-orange-400 shrink-0" />
        <span>
          <strong>Pop-up notice armed:</strong> Reminders list automatically lights up orange on approach. Use system <strong>WarpTime</strong> to fast-forward.
        </span>
      </div>
    </div>
  );
}
