/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { ClassSession, DayOfWeek } from '../types';
import { minutesUntilClass, COLOR_MAPS, formatMinutesToTime } from '../utils/timeUtils';
import { Bell, BellRing, MapPin, X, Award, CheckCircle2, Volume2, VolumeX, GraduationCap, Clock } from 'lucide-react';

interface PopupAlertsProps {
  classes: ClassSession[];
  currentDay: DayOfWeek;
  currentMinutes: number; // minutes from start of day
  warningWindowMinutes: number; // e.g., 60 minutes
}

export default function PopupAlerts({
  classes,
  currentDay,
  currentMinutes,
  warningWindowMinutes
}: PopupAlertsProps) {
  const [dismissedSessionIds, setDismissedSessionIds] = useState<Record<string, boolean>>({});
  const [isMuted, setIsMuted] = useState(false);
  const playSoundRef = useRef<(() => void) | null>(null);

  // Sound generator
  useEffect(() => {
    playSoundRef.current = () => {
      if (isMuted) return;
      try {
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        if (!AudioContext) return;
        const ctx = new AudioContext();

        const osc1 = ctx.createOscillator();
        const gain1 = ctx.createGain();
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(587.33, ctx.currentTime);
        gain1.gain.setValueAtTime(0.1, ctx.currentTime);
        gain1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
        osc1.connect(gain1);
        gain1.connect(ctx.destination);
        osc1.start();
        osc1.stop(ctx.currentTime + 0.4);

        setTimeout(() => {
          try {
            const osc2 = ctx.createOscillator();
            const gain2 = ctx.createGain();
            osc2.type = 'sine';
            osc2.frequency.setValueAtTime(880.00, ctx.currentTime);
            gain2.gain.setValueAtTime(0.1, ctx.currentTime);
            gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
            osc2.connect(gain2);
            gain2.connect(ctx.destination);
            osc2.start();
            osc2.stop(ctx.currentTime + 0.6);
          } catch (e) {}
        }, 120);
      } catch (err) {}
    };
  }, [isMuted]);

  // Filter sessions inside simulated warning range
  const activeAlerts = classes
    .map((session) => {
      const remaining = minutesUntilClass(session, currentDay, currentMinutes);
      return { session, remaining };
    })
    .filter(({ session, remaining }) => {
      return remaining > 0 && remaining <= warningWindowMinutes && !dismissedSessionIds[session.id];
    });

  // Chime trigger on new alert counts
  const previousActiveCount = useRef(0);
  useEffect(() => {
    if (activeAlerts.length > previousActiveCount.current) {
      if (playSoundRef.current) {
        playSoundRef.current();
      }
    }
    previousActiveCount.current = activeAlerts.length;
  }, [activeAlerts.length]);

  const handleDismiss = (id: string) => {
    setDismissedSessionIds((prev) => ({ ...prev, [id]: true }));
  };

  const handleResetDismissals = () => {
    setDismissedSessionIds({});
  };

  return (
    <div id="alerts-container" className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 id="alerts-title" className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
          {activeAlerts.length > 0 ? (
            <span className="flex items-center gap-1.5 text-orange-600 animate-pulse font-extrabold">
              <BellRing className="h-3.5 w-3.5" /> REMINDER BLINKER ({activeAlerts.length})
            </span>
          ) : (
            <span className="flex items-center gap-1.5">
              <Bell className="h-3.5 w-3.5 text-slate-400" /> TIMETABLE SATELLITE
            </span>
          )}
        </h3>

        <div className="flex items-center gap-2">
          {Object.keys(dismissedSessionIds).length > 0 && (
            <button
              id="reset-dismissals-btn"
              onClick={handleResetDismissals}
              className="text-[10px] uppercase font-bold text-indigo-600 hover:text-indigo-800 transition tracking-wider cursor-pointer"
            >
              Undismiss
            </button>
          )}
          
          <button
            id="toggle-mute-btn"
            onClick={() => setIsMuted(!isMuted)}
            className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 transition"
            title={isMuted ? 'Unmute' : 'Mute Sound'}
          >
            {isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {activeAlerts.length === 0 ? (
        <div id="no-active-alerts-placeholder" className="bg-white rounded-3xl border-2 border-slate-100 p-6 text-center shadow-xs flex flex-col justify-center items-center py-10">
          <CheckCircle2 className="h-8 w-8 text-indigo-500 mb-2 opacity-80" />
          <h4 className="font-bold text-sm text-slate-800">Pop-up Alerts Armed</h4>
          <p className="text-xs text-slate-500 mt-1 max-w-xs leading-normal">
            No lectures starting in the next {warningWindowMinutes} minutes. Triggered warnings will blink and chime right here.
          </p>
        </div>
      ) : (
        <div id="active-popup-list" className="space-y-4">
          {activeAlerts.map(({ session, remaining }) => {
            return (
              <div
                key={session.id}
                id={`alert-card-${session.id}`}
                className="bg-white rounded-3xl border-2 border-orange-200 p-6 shadow-md flex flex-col justify-between relative overflow-hidden animate-fadeIn"
              >
                
                {/* Live Alert pinging indicator */}
                <div className="absolute top-0 right-0 p-5">
                  <span className="flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-orange-500"></span>
                  </span>
                </div>

                <div>
                  <span className="px-2.5 py-0.5 bg-orange-100 text-orange-700 text-[10px] font-extrabold rounded-full uppercase tracking-wider mb-3 inline-block">
                    Upcoming Alert
                  </span>
                  
                  <h2 id={`alert-name-${session.id}`} className="text-2xl font-black text-slate-800 tracking-tight leading-tight">
                    {session.name}
                  </h2>
                  
                  <p className="text-xs font-semibold text-slate-500 mt-1 flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    {session.location || 'No room designated'} {session.instructor ? `• ${session.instructor}` : ''}
                  </p>
                </div>

                {/* Counter statistics */}
                <div className="flex items-center gap-3 mt-4">
                  <div className="bg-indigo-50 rounded-xl p-2.5 flex-1 text-center">
                    <p className="text-[9px] font-extrabold text-indigo-400 uppercase">Starts At</p>
                    <p className="text-base font-bold text-indigo-700 font-mono">{session.startTime}</p>
                  </div>
                  <div className="bg-orange-50 border border-orange-100 rounded-xl p-2.5 flex-1 text-center">
                    <p className="text-[9px] font-extrabold text-orange-500 uppercase">Alert Trigger</p>
                    <p className="text-base font-extrabold text-orange-700 animate-pulse font-mono">In {remaining}m</p>
                  </div>
                </div>

                {/* Dismiss button */}
                <button
                  id={`dismiss-alert-btn-${session.id}`}
                  onClick={() => handleDismiss(session.id)}
                  className="w-full bg-slate-900 text-white hover:bg-orange-600 transition-colors py-2.5 rounded-xl font-bold text-xs mt-4 uppercase tracking-wider cursor-pointer shadow-sm"
                >
                  Dismiss / Got it
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
