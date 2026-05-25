/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { ClassSession, DayOfWeek } from './types';
import { SAMPLE_CLASSES, getCurrentDayName } from './utils/timeUtils';
import ClassForm from './components/ClassForm';
import TimeController from './components/TimeController';
import PopupAlerts from './components/PopupAlerts';
import TimetableGrid from './components/TimetableGrid';
import NextClassFocus from './components/NextClassFocus';
import { Sparkles, CalendarRange, Clock, Laptop } from 'lucide-react';

export default function App() {
  // Synchronous initial read of stored classes to avoid hydration flickers
  const [classes, setClasses] = useState<ClassSession[]>(() => {
    try {
      const stored = localStorage.getItem('class_timetable_data');
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error('Failed to parse stored class timetable data:', e);
    }
    return SAMPLE_CLASSES; // Use sample data by default on first load
  });

  // Current real system date state
  const [realDate, setRealDate] = useState<Date>(new Date());
  
  // Simulation / Time Warp state
  const [isSimulated, setIsSimulated] = useState<boolean>(false);
  const [simulatedDay, setSimulatedDay] = useState<DayOfWeek>('Monday');
  const [simulatedMinutes, setSimulatedMinutes] = useState<number>(540); // Defaults to 09:00 AM (9 * 60)

  // Configuration for popup alerts (warning beforehand window in minutes, default 1 hour / 60 mins)
  const [warningWindowMinutes, setWarningWindowMinutes] = useState<number>(60);

  // Active editing session
  const [editingSession, setEditingSession] = useState<ClassSession | null>(null);

  // Periodically update modern clock every second
  useEffect(() => {
    const timer = setInterval(() => {
      setRealDate(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Save to local storage whenever list changes
  useEffect(() => {
    try {
      localStorage.setItem('class_timetable_data', JSON.stringify(classes));
    } catch (e) {
      console.error('Failed to persist timetable updates:', e);
    }
  }, [classes]);

  // Handle class item saving
  const handleSaveClass = (savedSession: ClassSession) => {
    setClasses((prev) => {
      const exists = prev.some((c) => c.id === savedSession.id);
      if (exists) {
        return prev.map((c) => (c.id === savedSession.id ? savedSession : c));
      } else {
        return [...prev, savedSession];
      }
    });
    setEditingSession(null);
  };

  // Handle class item deletion
  const handleDeleteClass = (id: string) => {
    setClasses((prev) => prev.filter((c) => c.id !== id));
    if (editingSession?.id === id) {
      setEditingSession(null);
    }
  };

  // Reset timetable layout to initial demo state
  const handleResetToSample = () => {
    setClasses(SAMPLE_CLASSES);
    setEditingSession(null);
  };

  // Wipe timetable blank
  const handleClearAll = () => {
    setClasses([]);
    setEditingSession(null);
  };

  // Computing actual state parameters for current day & minutes depending on simulation toggle
  const activeDay: DayOfWeek = isSimulated ? simulatedDay : getCurrentDayName(realDate);
  const activeMinutes: number = isSimulated 
    ? simulatedMinutes 
    : realDate.getHours() * 60 + realDate.getMinutes();

  // Header real clock formatting
  const realTimeStr = realDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const realDateFormatted = realDate.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' });

  return (
    <div id="app-wrapper" className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans p-4 sm:p-6 lg:p-8 overflow-x-hidden antialiased selection:bg-indigo-100">
      
      {/* Primary Bento Container */}
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* CHRONOCLASS HEADER */}
        <header id="app-header" className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-slate-200">
          <div className="space-y-1">
            <h1 id="app-main-title" className="text-3xl font-black text-slate-800 tracking-tight flex items-center gap-1">
              ChronoClass<span className="text-indigo-650">.</span>
            </h1>
            <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider block">
              Manage your academic rhythm • Pop-up alarm triggers
            </p>
          </div>

          {/* Dynamic Live Clock Block */}
          <div className="text-left sm:text-right">
            <p className="text-3xl font-bold text-slate-705 font-mono tracking-tight leading-none">
              {realTimeStr}
            </p>
            <p className="text-[10px] font-extrabold text-indigo-500 uppercase tracking-widest mt-1.5">
              {realDateFormatted}
            </p>
          </div>
        </header>

        {/* 12-COLUMN BENTO GRID DASHBOARD */}
        <div id="timetable-manager-dashboard" className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          
          {/* Bento Cell 1: Next Class Focus (Upcoming Alert / Live status) */}
          <div className="lg:col-span-8">
            <NextClassFocus 
              classes={classes} 
              currentDay={activeDay} 
              currentMinutes={activeMinutes} 
            />
          </div>

          {/* Bento Cell 2: System Time Engine Warp Controls */}
          <div className="lg:col-span-4">
            <TimeController
              isSimulated={isSimulated}
              setIsSimulated={setIsSimulated}
              simulatedDay={simulatedDay}
              setSimulatedDay={setSimulatedDay}
              simulatedMinutes={simulatedMinutes}
              setSimulatedMinutes={setSimulatedMinutes}
              realDate={realDate}
              warningWindowMinutes={warningWindowMinutes}
              setWarningWindowMinutes={setWarningWindowMinutes}
            />
          </div>

          {/* Bento Cell 3: Popup Blinker Warnings */}
          <div className="lg:col-span-4">
            <PopupAlerts
              classes={classes}
              currentDay={activeDay}
              currentMinutes={activeMinutes}
              warningWindowMinutes={warningWindowMinutes}
            />
          </div>

          {/* Bento Cell 4: Recorded Classes Stat (Total Classes) */}
          <div className="lg:col-span-2 bg-white rounded-3xl border-2 border-slate-200 p-6 flex flex-col justify-between shadow-xs transition hover:border-slate-300">
            <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Recorded</p>
            <div className="mt-4">
              <p className="text-4xl font-black text-indigo-600 font-mono tracking-tight leading-none">
                {classes.length}
              </p>
              <p className="text-[11px] text-slate-500 font-bold mt-1 uppercase tracking-wide">
                Lecture{classes.length !== 1 ? 's' : ''} logged
              </p>
            </div>
          </div>

          {/* Bento Cell 5: Study Days Stat (Days Active) */}
          <div className="lg:col-span-2 bg-emerald-500 rounded-3xl p-6 flex flex-col justify-between text-white shadow-xs transition hover:bg-emerald-600">
            <p className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-100">Study Days</p>
            <div className="mt-4">
              <p className="text-4xl font-black font-mono tracking-tight leading-none">
                {new Set(classes.map(c => c.day)).size}
              </p>
              <p className="text-[11px] text-emerald-100 font-bold mt-1 uppercase tracking-wide">
                Active Days
              </p>
            </div>
          </div>

          {/* Bento Cell 6: Demo Blueprint Loader Block */}
          <div className="lg:col-span-4 bg-white rounded-3xl border-2 border-slate-200 p-6 flex flex-col justify-between shadow-xs transition hover:border-slate-300">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Timetable Draft</p>
              <h4 className="text-sm font-bold text-slate-700 mt-1">Populate with mock syllabus classes?</h4>
              <p className="text-[11px] text-slate-500 font-medium mt-1 leading-relaxed">
                Reset database immediately to evaluate our smart countdown alerts without typing.
              </p>
            </div>
            
            <button
              id="reset-to-sample-btn-body"
              onClick={() => {
                if (window.confirm('Reset schedule back to pre-filled sample classes?')) {
                  handleResetToSample();
                }
              }}
              className="w-full mt-4 bg-slate-100 hover:bg-indigo-50 border border-slate-200 text-slate-700 hover:text-indigo-700 transition font-bold text-xs py-2.5 rounded-xl uppercase tracking-wider cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Sparkles className="h-3.5 w-3.5" /> Load Template classes
            </button>
          </div>

          {/* Bento Cell 7: Key in New / Edit Class Form */}
          <div className="lg:col-span-4 h-full">
            <ClassForm
              onSave={handleSaveClass}
              onClearAll={handleClearAll}
              editingSession={editingSession}
              onCancelEdit={() => setEditingSession(null)}
            />
          </div>

          {/* Bento Cell 8: Main Schedule Overview calendar board */}
          <div className="lg:col-span-8">
            <TimetableGrid
              classes={classes}
              currentDay={activeDay}
              currentMinutes={activeMinutes}
              onEdit={setEditingSession}
              onDelete={handleDeleteClass}
            />
          </div>

        </div>

        {/* FOOTER */}
        <footer id="app-footer" className="pt-8 pb-4 border-t border-slate-200 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-semibold text-slate-400">
          <div>
            <span>© 2026 ChronoClass. All rights reserved.</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1">
              <Laptop className="h-3.5 w-3.5 text-slate-400" /> Offline Persistence Active (LocalStorage)
            </span>
          </div>
        </footer>

      </div>
    </div>
  );
}
