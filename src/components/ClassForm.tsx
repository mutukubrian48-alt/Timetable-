/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { DayOfWeek, ClassSession, DAYS_OF_WEEK } from '../types';
import { COLOR_MAPS } from '../utils/timeUtils';
import { Plus, Check, Trash2, X, GraduationCap, MapPin, Clock, CalendarDays, User } from 'lucide-react';

interface ClassFormProps {
  onSave: (session: ClassSession) => void;
  onClearAll?: () => void;
  editingSession: ClassSession | null;
  onCancelEdit: () => void;
}

export default function ClassForm({ onSave, onClearAll, editingSession, onCancelEdit }: ClassFormProps) {
  const [name, setName] = useState('');
  const [day, setDay] = useState<DayOfWeek>('Monday');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:30');
  const [location, setLocation] = useState('');
  const [instructor, setInstructor] = useState('');
  const [color, setColor] = useState('indigo');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (editingSession) {
      setName(editingSession.name);
      setDay(editingSession.day);
      setStartTime(editingSession.startTime);
      setEndTime(editingSession.endTime);
      setLocation(editingSession.location || '');
      setInstructor(editingSession.instructor || '');
      setColor(editingSession.color);
      setError(null);
    } else {
      resetForm();
    }
  }, [editingSession]);

  const resetForm = () => {
    setName('');
    setDay('Monday');
    setStartTime('09:00');
    setEndTime('10:30');
    setLocation('');
    setInstructor('');
    setColor('indigo');
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Please provide a class name.');
      return;
    }

    const startMins = parseTimeToMinutes(startTime);
    const endMins = parseTimeToMinutes(endTime);

    if (startMins >= endMins) {
      setError('End time must be after start time.');
      return;
    }

    const sessionData: ClassSession = {
      id: editingSession ? editingSession.id : Math.random().toString(36).substring(2, 9),
      name: name.trim(),
      day,
      startTime,
      endTime,
      location: location.trim() || undefined,
      instructor: instructor.trim() || undefined,
      color
    };

    onSave(sessionData);
    resetForm();
    if (editingSession) {
      onCancelEdit();
    }
  };

  const parseTimeToMinutes = (timeStr: string): number => {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
  };

  return (
    <div id="class-editor-panel" className="bg-white rounded-3xl border-2 border-slate-200 p-6 flex flex-col h-full shadow-sm">
      <div className="flex justify-between items-center mb-5">
        <h3 id="form-heading" className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <GraduationCap className="h-5 w-5 text-indigo-505" />
          {editingSession ? 'Edit Class' : 'Quick Add'}
        </h3>
        {editingSession && (
          <button
            id="cancel-edit-btn"
            onClick={onCancelEdit}
            className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-700 transition"
            title="Cancel Editing"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <form id="class-form" onSubmit={handleSubmit} className="space-y-4 flex-1 flex flex-col justify-between">
        <div className="space-y-4">
          {error && (
            <div id="form-error-banner" className="bg-orange-50 text-orange-700 border border-orange-100 p-3 rounded-xl text-xs font-semibold">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="class-name-input" className="text-[10px] font-bold text-slate-400 uppercase ml-1 block mb-1">
              Subject Name *
            </label>
            <input
              id="class-name-input"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Organic Chem"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-500 focus:bg-white transition text-slate-800"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="class-start-input" className="text-[10px] font-bold text-slate-400 uppercase ml-1 block mb-1">
                Start Time
              </label>
              <input
                id="class-start-input"
                type="time"
                required
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-500 focus:bg-white transition text-slate-800"
              />
            </div>

            <div>
              <label htmlFor="class-day-input" className="text-[10px] font-bold text-slate-400 uppercase ml-1 block mb-1">
                Day of Week
              </label>
              <select
                id="class-day-input"
                value={day}
                onChange={(e) => setDay(e.target.value as DayOfWeek)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-500 focus:bg-white transition text-slate-800 cursor-pointer"
              >
                {DAYS_OF_WEEK.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3">
            <div>
              <label htmlFor="class-end-input" className="text-[10px] font-bold text-slate-400 uppercase ml-1 block mb-1">
                End Time
              </label>
              <input
                id="class-end-input"
                type="time"
                required
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-500 focus:bg-white transition text-slate-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="class-location-input" className="text-[10px] font-bold text-slate-400 uppercase ml-1 block mb-1">
                Venue
              </label>
              <input
                id="class-location-input"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Hall B / Zoom"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-500 focus:bg-white transition text-slate-800"
              />
            </div>

            <div>
              <label htmlFor="class-instructor-input" className="text-[10px] font-bold text-slate-400 uppercase ml-1 block mb-1">
                Instructor
              </label>
              <input
                id="class-instructor-input"
                type="text"
                value={instructor}
                onChange={(e) => setInstructor(e.target.value)}
                placeholder="Prof. Richardson"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-500 focus:bg-white transition text-slate-800"
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase ml-1 block mb-2">
              Color Tag
            </label>
            <div id="color-selector" className="flex flex-wrap gap-2">
              {Object.keys(COLOR_MAPS).map((key) => {
                const active = color === key;
                const clr = COLOR_MAPS[key];
                return (
                  <button
                    key={key}
                    id={`color-btn-${key}`}
                    type="button"
                    onClick={() => setColor(key)}
                    className={`h-7 px-2.5 py-1 rounded-xl text-xs font-semibold flex items-center gap-1.5 border border-solid transition cursor-pointer ${clr.bg} ${clr.text} ${
                      active ? 'ring-2 ring-indigo-500 scale-105 border-slate-400' : 'border-transparent opacity-80 hover:opacity-100'
                    }`}
                  >
                    <span className={`h-2.5 w-2.5 rounded-full ${clr.accent}`} />
                    <span className="capitalize text-[10px]">{key}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2 pt-4 mt-auto">
          <button
            id="save-class-submit"
            type="submit"
            className="w-full bg-slate-900 text-white py-3.5 rounded-2xl font-bold text-sm hover:bg-indigo-650 transition-colors shadow-md shadow-slate-100 flex items-center justify-center gap-2 cursor-pointer"
          >
            {editingSession ? (
              <>
                <Check className="h-4 w-4" /> Save Schedule Entry
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" /> Add to Timetable
              </>
            )}
          </button>

          {!editingSession && onClearAll && (
            <button
              id="clear-all-classes-btn"
              type="button"
              onClick={() => {
                if (window.confirm('Are you sure you want to delete all classes inside your timetable?')) {
                  onClearAll();
                }
              }}
              className="w-full py-2.5 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50 transition flex items-center justify-center gap-1 cursor-pointer"
              title="Clear entire timetable"
            >
              <Trash2 className="h-4 w-4" /> Clear All Classes
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
