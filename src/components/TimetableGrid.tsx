/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ClassSession, DayOfWeek, DAYS_OF_WEEK } from '../types';
import { COLOR_MAPS, parseTimeToMinutes } from '../utils/timeUtils';
import { Edit3, Trash2, MapPin, User, CalendarRange, Clock, LayoutGrid, CalendarDays, ExternalLink, Sparkles } from 'lucide-react';

interface TimetableGridProps {
  classes: ClassSession[];
  currentDay: DayOfWeek;
  currentMinutes: number; // minutes from start of day
  onEdit: (session: ClassSession) => void;
  onDelete: (id: string) => void;
}

type ViewMode = 'grid' | 'focused';

export default function TimetableGrid({
  classes,
  currentDay,
  currentMinutes,
  onEdit,
  onDelete
}: TimetableGridProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [selectedDayFocus, setSelectedDayFocus] = useState<DayOfWeek>(currentDay);

  // Group and sort classes by day and start time
  const getSortedClassesForDay = (day: DayOfWeek): ClassSession[] => {
    return classes
      .filter((c) => c.day === day)
      .sort((a, b) => parseTimeToMinutes(a.startTime) - parseTimeToMinutes(b.startTime));
  };

  // Helper to determine status: 'ongoing', 'upcoming', or 'passed'
  const getClassStatus = (session: ClassSession): 'ongoing' | 'upcoming' | 'passed' => {
    if (session.day !== currentDay) return 'upcoming';

    const start = parseTimeToMinutes(session.startTime);
    const end = parseTimeToMinutes(session.endTime);

    if (currentMinutes >= start && currentMinutes < end) {
      return 'ongoing';
    } else if (currentMinutes >= end) {
      return 'passed';
    } else {
      return 'upcoming';
    }
  };

  return (
    <div id="timetable-display-root" className="bg-white rounded-3xl border-2 border-slate-200 p-6 flex flex-col h-full shadow-sm space-y-6">
      
      {/* View controls */}
      <div id="grid-controls" className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h3 id="grid-title" className="font-bold text-slate-800 text-lg flex items-center gap-2">
            <CalendarRange className="h-5 w-5 text-indigo-600" />
            Week Overview
          </h3>
          <p className="text-xs text-slate-500 font-medium">
            Standard visual grid representing your logged classes.
          </p>
        </div>

        <div id="view-tabs" className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl w-full sm:w-auto border border-slate-200">
          <button
            id="view-grid-tab"
            onClick={() => setViewMode('grid')}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-1 cursor-pointer px-3 py-1.5 text-xs font-bold rounded-lg transition ${
              viewMode === 'grid'
                ? 'bg-white text-slate-900 shadow-sm border border-slate-200/50'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" /> Grid View
          </button>
          <button
            id="view-focused-tab"
            onClick={() => setViewMode('focused')}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-1 cursor-pointer px-3 py-1.5 text-xs font-bold rounded-lg transition ${
              viewMode === 'focused'
                ? 'bg-white text-slate-900 shadow-sm border border-slate-200/50'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <CalendarDays className="h-3.5 w-3.5" /> Day Focus
          </button>
        </div>
      </div>

      {/* Specific focused single day selection bar */}
      {viewMode === 'focused' && (
        <div id="day-bar" className="flex flex-wrap gap-1 border-b border-slate-100 pb-3">
          {DAYS_OF_WEEK.map((d) => {
            const isToday = currentDay === d;
            const isFocus = selectedDayFocus === d;
            const count = classes.filter((c) => c.day === d).length;
            return (
              <button
                key={d}
                id={`day-select-${d}`}
                onClick={() => setSelectedDayFocus(d)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                  isFocus
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-700'
                }`}
              >
                <span>{d.substring(0, 3)}</span>
                {count > 0 && (
                  <span className={`px-1 rounded-md text-[9px] font-bold ${
                    isFocus ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-600'
                  }`}>
                    {count}
                  </span>
                )}
                {isToday && (
                  <span className="h-1.5 w-1.5 rounded-full bg-orange-500" title="Today" />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* RENDER - WEEK GRID */}
      {viewMode === 'grid' && (
        <div id="grid-columns" className="grid grid-cols-1 md:grid-cols-7 gap-3.5 flex-1">
          {DAYS_OF_WEEK.map((day) => {
            const dayClasses = getSortedClassesForDay(day);
            const isToday = currentDay === day;

            return (
              <div
                key={day}
                id={`grid-day-col-${day}`}
                className={`flex flex-col min-h-[300px] rounded-2xl p-3 border transition ${
                  isToday
                    ? 'bg-indigo-50/50 border-indigo-250 ring-2 ring-indigo-50 shadow-sm'
                    : 'bg-slate-50 border-slate-100'
                }`}
              >
                {/* Day Header */}
                <div className="flex justify-between items-center mb-3 pb-1.5 border-b border-indigo-100/50">
                  <span className={`text-[10px] uppercase font-bold tracking-widest ${isToday ? 'text-indigo-600' : 'text-slate-400'}`}>
                    {day.substring(0, 3)}
                  </span>
                  
                  {isToday ? (
                    <span className="flex items-center gap-1">
                      <span className="h-1.5 w-1.5 rounded-full bg-orange-500 animate-pulse" />
                      <span className="text-[8px] font-extrabold text-orange-600 uppercase tracking-widest">Live</span>
                    </span>
                  ) : (
                    dayClasses.length > 0 && (
                      <span className="text-[9px] font-bold text-slate-400 bg-slate-200/50 px-1.5 rounded">
                        {dayClasses.length}
                      </span>
                    )
                  )}
                </div>

                {/* Day Classes */}
                <div className="space-y-2.5 flex-1 flex flex-col justify-start">
                  {dayClasses.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center py-10 text-center bg-white/40 rounded-xl border border-dashed border-slate-200/50 p-1">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Empty</span>
                    </div>
                  ) : (
                    dayClasses.map((session) => {
                      const status = getClassStatus(session);
                      const clr = COLOR_MAPS[session.color] || COLOR_MAPS.indigo;

                      return (
                        <div
                          key={session.id}
                          id={`class-card-g-${session.id}`}
                          className={`group relative p-3 rounded-xl bg-white border border-slate-150 shadow-xs hover:shadow-md hover:border-slate-350 transition flex flex-col justify-between ${
                            status === 'ongoing' ? 'ring-2 ring-orange-500 border-orange-300' : ''
                          }`}
                        >
                          {/* Accent Color strip on side */}
                          <div className={`absolute top-0 bottom-0 left-0 w-1 rounded-l-xl ${clr.accent}`} />

                          {/* Top Tag line */}
                          <div className="flex items-start justify-between gap-1 mb-1 pl-1">
                            <span className="text-[9px] font-bold text-indigo-600 font-mono">
                              {session.startTime}
                            </span>
                            
                            {status === 'ongoing' && (
                              <span className="bg-orange-500 text-white rounded px-1 text-[8px] font-extrabold uppercase animate-pulse leading-none py-0.5">
                                Now
                              </span>
                            )}
                          </div>

                          <h4 id={`class-name-g-${session.id}`} className="font-bold text-[11px] text-slate-800 pr-5 leading-snug truncate pl-1" title={session.name}>
                            {session.name}
                          </h4>

                          {/* Extra info */}
                          {(session.location || session.instructor) && (
                            <div className="mt-2 pt-1.5 border-t border-dashed border-slate-100 text-[9px] text-slate-500 space-y-0.5 pl-1">
                              {session.location && (
                                <div className="flex items-center gap-1">
                                  <MapPin className="h-2.5 w-2.5 text-slate-400 shrink-0" />
                                  <span className="truncate">{session.location}</span>
                                </div>
                              )}
                              {session.instructor && (
                                <div className="flex items-center gap-1">
                                  <User className="h-2.5 w-2.5 text-slate-400 shrink-0" />
                                  <span className="truncate">{session.instructor}</span>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Quick hover trigger actions */}
                          <div id={`actions-g-${session.id}`} className="absolute top-1.5 right-1.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 flex items-center gap-0.5 bg-slate-50 p-0.5 rounded-lg border border-slate-200 transition">
                            <button
                              id={`edit-g-${session.id}`}
                              onClick={() => onEdit(session)}
                              className="p-1 rounded text-slate-650 hover:text-indigo-600 hover:bg-white transition"
                              title="Edit"
                            >
                              <Edit3 className="h-2.5 w-2.5" />
                            </button>
                            <button
                              id={`delete-g-${session.id}`}
                              onClick={() => {
                                if (window.confirm(`Delete ${session.name}?`)) {
                                  onDelete(session.id);
                                }
                              }}
                              className="p-1 rounded text-red-500 hover:text-red-700 hover:bg-white transition"
                              title="Delete"
                            >
                              <Trash2 className="h-2.5 w-2.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* RENDER - SINGLE DAILY FOCUSED TIMELINE */}
      {viewMode === 'focused' && (
        <div id="focused-view-timeline" className="bg-slate-50 border border-slate-150 p-6 rounded-2xl w-full flex-1">
          <div className="flex justify-between items-center mb-5">
            <h4 id="focus-title" className="font-bold text-slate-800 text-sm">
              Schedule on {selectedDayFocus} {selectedDayFocus === currentDay && '• Today'}
            </h4>
            <span className="text-[10px] font-bold text-slate-400 bg-white border border-slate-200 px-2.5 py-0.5 rounded-full uppercase">
              {getSortedClassesForDay(selectedDayFocus).length} Entries
            </span>
          </div>

          {getSortedClassesForDay(selectedDayFocus).length === 0 ? (
            <div id="no-classes-day-placeholder" className="py-14 text-center text-slate-400">
              <Clock className="h-8 w-8 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-bold">Free Day</p>
              <p className="text-xs text-slate-500 mt-1">No scheduled lectures inside this bento block.</p>
            </div>
          ) : (
            <div id="timeline-stack" className="space-y-3.5">
              {getSortedClassesForDay(selectedDayFocus).map((session, index) => {
                const status = getClassStatus(session);
                const clr = COLOR_MAPS[session.color] || COLOR_MAPS.indigo;

                return (
                  <div
                    key={session.id}
                    id={`class-card-f-${session.id}`}
                    className={`flex items-start gap-4 p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs transition ${
                      status === 'ongoing' ? 'ring-2 ring-orange-500 border-orange-350' : ''
                    }`}
                  >
                    {/* Time side block */}
                    <div className="w-20 shrink-0 text-left">
                      <span className="block text-sm font-bold text-slate-800 font-mono leading-none">
                        {session.startTime}
                      </span>
                      <span className="block text-[11px] text-slate-500 font-semibold font-mono mt-1">
                        to {session.endTime}
                      </span>
                      {status === 'ongoing' && (
                        <span className="inline-block mt-2 bg-orange-400 text-white rounded-full px-2 py-0.5 text-[8px] font-extrabold uppercase animate-pulse tracking-wide">
                          Live
                        </span>
                      )}
                    </div>

                    {/* Timeline line Badge */}
                    <div className="h-full flex flex-col items-center pt-1.5">
                      <div className={`h-2.5 w-2.5 rounded-full ${clr.accent}`} />
                    </div>

                    {/* Content & Actions */}
                    <div className="grow space-y-2">
                      <div className="flex justify-between items-start gap-1">
                        <div>
                          <h4 id={`class-name-f-${session.id}`} className="font-bold text-slate-800 text-sm">
                            {session.name}
                          </h4>
                        </div>
                        
                        <div id={`actions-f-${session.id}`} className="flex items-center gap-1.5">
                          <button
                            id={`edit-f-${session.id}`}
                            onClick={() => onEdit(session)}
                            className="p-1 rounded bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-indigo-650 transition cursor-pointer"
                            title="Edit"
                          >
                            <Edit3 className="h-3 w-3" />
                          </button>
                          <button
                            id={`delete-f-${session.id}`}
                            onClick={() => {
                              if (window.confirm(`Delete ${session.name}?`)) {
                                onDelete(session.id);
                              }
                            }}
                            className="p-1 rounded bg-slate-50 hover:bg-slate-100 border border-slate-200 text-red-500 hover:text-red-700 transition cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                        {session.location && (
                          <span className="flex items-center gap-1 text-[11px] font-bold">
                            <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                            {session.location}
                          </span>
                        )}
                        {session.instructor && (
                          <span className="flex items-center gap-1 text-[11px] font-bold">
                            <User className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                            {session.instructor}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
