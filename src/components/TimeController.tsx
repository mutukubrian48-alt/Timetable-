/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { DayOfWeek, DAYS_OF_WEEK } from '../types';
import { getCurrentDayName, formatMinutesToTime } from '../utils/timeUtils';
import { Clock, Play, AlertCircle, Settings2, Sliders, Sparkles, Volume2 } from 'lucide-react';

interface TimeControllerProps {
  // Current time state
  isSimulated: boolean;
  setIsSimulated: (v: boolean) => void;
  simulatedDay: DayOfWeek;
  setSimulatedDay: (day: DayOfWeek) => void;
  simulatedMinutes: number; // minutes from start of day e.g. 540 for 09:00
  setSimulatedMinutes: (mins: number) => void;
  realDate: Date;
  
  // Alert preference state
  warningWindowMinutes: number;
  setWarningWindowMinutes: (mins: number) => void;
}

export default function TimeController({
  isSimulated,
  setIsSimulated,
  simulatedDay,
  setSimulatedDay,
  simulatedMinutes,
  setSimulatedMinutes,
  realDate,
  warningWindowMinutes,
  setWarningWindowMinutes
}: TimeControllerProps) {
  
  // Real time values
  const realDayName = getCurrentDayName(realDate);
  const realTimeStr = realDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  // Simulated time formatted
  const simTimeStr = formatMinutesToTime(simulatedMinutes);

  const handleSimTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSimulatedMinutes(Number(e.target.value));
  };

  const syncSimToReal = () => {
    const hours = realDate.getHours();
    const minutes = realDate.getMinutes();
    setSimulatedDay(getCurrentDayName(realDate));
    setSimulatedMinutes(hours * 60 + minutes);
  };

  return (
    <div id="time-controller-widget" className="bg-indigo-600 text-white rounded-3xl p-6 shadow-xl shadow-indigo-100 flex flex-col justify-between h-full transition relative overflow-hidden">
      
      {/* Dynamic top ambient glow effect */}
      <div className="absolute top-0 right-0 w-44 h-44 bg-white/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />

      <div>
        <div className="flex justify-between items-start mb-4">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
            <Clock className="w-5 h-5 text-indigo-100" />
          </div>

          {/* Time mode selector pill */}
          <div id="time-mode-switch" className="flex items-center gap-1 p-0.5 bg-white/10 rounded-xl border border-white/10">
            <button
              id="real-time-toggle"
              onClick={() => setIsSimulated(false)}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider transition cursor-pointer ${
                !isSimulated ? 'bg-white text-indigo-700 shadow-sm' : 'text-indigo-200 hover:text-white'
              }`}
            >
              RealTime
            </button>
            <button
              id="simulated-time-toggle"
              onClick={() => {
                setIsSimulated(true);
                syncSimToReal();
              }}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider transition flex items-center gap-0.5 cursor-pointer ${
                isSimulated ? 'bg-white text-indigo-700 shadow-sm' : 'text-indigo-205 hover:text-white'
              }`}
            >
              <Play className="h-2 w-2 fill-current" /> WarpTime
            </button>
          </div>
        </div>

        {/* Dynamic header title */}
        <div className="mb-6">
          <span className="text-[10px] tracking-widest uppercase font-extrabold text-indigo-250 block">
            {isSimulated ? 'warp engine simulated' : 'synchronized system clock'}
          </span>
          <h2 id="controller-subtitle" className="text-3xl font-black tracking-tight mt-1">
            {isSimulated ? simTimeStr : realTimeStr}
          </h2>
          <p className="text-xs font-bold text-indigo-150 uppercase tracking-widest mt-1">
            {isSimulated ? `${simulatedDay}` : `${realDayName}`}
          </p>
        </div>

        {/* Warning settings */}
        <div id="popup-config-container" className="pt-4 border-t border-white/20 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-indigo-200">
              <Sliders className="h-3.5 w-3.5" />
              <span className="text-[10px] font-bold uppercase tracking-wider">
                Smart Alert Offset:
              </span>
            </div>
            
            <span className="bg-white/20 text-white rounded-md px-2 py-0.5 text-[10px] font-bold">
              {warningWindowMinutes === 60 ? '1 Hr Prior' : `${warningWindowMinutes} Mins Prior`}
            </span>
          </div>
          
          <div id="warning-window-selectors" className="grid grid-cols-6 gap-1 bg-white/10 p-1 rounded-xl">
            {[15, 30, 45, 60, 90, 120].map((mins) => {
              const active = warningWindowMinutes === mins;
              const formattedLabel = mins >= 60 ? `${mins / 60}h` : `${mins}m`;
              return (
                <button
                  key={mins}
                  id={`config-win-btn-${mins}`}
                  onClick={() => setWarningWindowMinutes(mins)}
                  className={`py-1 text-center rounded-lg text-[10px] font-bold transition cursor-pointer ${
                    active ? 'bg-white text-indigo-700 shadow-sm' : 'text-indigo-250 hover:text-white'
                  }`}
                  title={`${mins} minutes prior warning`}
                >
                  {formattedLabel}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Simulator slider controls */}
      {isSimulated && (
        <div id="simulation-interface" className="space-y-4 pt-4 mt-4 border-t border-white/20 animate-fadeIn">
          <div>
            <label className="block text-[10px] font-bold text-indigo-200 uppercase mb-2">
              Time Scrub Dial
            </label>
            <input
              id="sim-time-slider"
              type="range"
              min="0"
              max="1439"
              step="5"
              value={simulatedMinutes}
              onChange={handleSimTimeChange}
              className="w-full accent-white bg-indigo-700/60 rounded-lg cursor-pointer h-1.5"
            />
            <div className="flex justify-between text-[8px] text-indigo-200/80 font-mono mt-1">
              <span>12 AM</span>
              <span>06 AM</span>
              <span>12 PM</span>
              <span>06 PM</span>
              <span>11:55 PM</span>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-indigo-200 uppercase mb-2">
              Select Simulated Day
            </label>
            <div id="sim-day-selector" className="grid grid-cols-7 gap-1">
              {DAYS_OF_WEEK.map((d) => {
                const active = simulatedDay === d;
                const shortDay = d.substring(0, 1); // Single letter M T W T F S S
                return (
                  <button
                    key={d}
                    id={`sim-day-btn-${d}`}
                    onClick={() => setSimulatedDay(d)}
                    className={`py-1 text-center rounded-lg text-[10px] font-bold transition cursor-pointer ${
                      active ? 'bg-white text-indigo-700 shadow-sm' : 'bg-white/10 text-indigo-200 hover:text-white'
                    }`}
                    title={d}
                  >
                    {shortDay}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between text-[10px] bg-white/10 p-2.5 rounded-xl border border-white/5">
            <span className="flex items-center gap-1 text-indigo-150">
              <Sparkles className="h-3 w-3 text-amber-300" />
              Scrub above to simulate alarms
            </span>
            <button
              id="sync-time-btn"
              onClick={syncSimToReal}
              className="px-2 py-1 text-[9px] font-bold uppercase bg-white text-indigo-700 rounded transition"
            >
              RealNow
            </button>
          </div>
        </div>
      )}

      {/* Info paragraph embedded */}
      <div className="pt-4 mt-4 border-t border-white/15 text-[10px] text-indigo-200 leading-relaxed">
        <strong>1-Hr Smart Alert</strong> system triggers pop-up alerts exactly {warningWindowMinutes} mins before any timetable class starts. Keep this tab open to monitor countdown clock sweeps.
      </div>
    </div>
  );
}
