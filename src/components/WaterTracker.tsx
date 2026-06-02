/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { WaterLog } from '../types';
import { Droplet, Plus, Trash2, Zap, Trophy } from 'lucide-react';

interface WaterTrackerProps {
  waterLogs: WaterLog[];
  onAddWater: (amountMl: number) => void;
  onRemoveWater: (id: string) => void;
}

export default function WaterTracker({ waterLogs, onAddWater, onRemoveWater }: WaterTrackerProps) {
  const [customAmount, setCustomAmount] = useState<string>('');

  const totalWaterIntake = waterLogs.reduce((sum, item) => sum + item.amountMl, 0);
  const goalWaterIntake = 3000; // 3 Litres standard recommendation
  const percentage = Math.min(Math.round((totalWaterIntake / goalWaterIntake) * 100), 100);

  const handleCustomAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(customAmount, 10);
    if (parsed && parsed > 0 && parsed <= 5000) {
      onAddWater(parsed);
      setCustomAmount('');
    }
  };

  return (
    <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-6 animate-fade-in" id="water-tracker-container">
      {/* Liquid Animation Indicator Column */}
      <div className="bg-[#0b0b0b]/90 border border-white/8 rounded-3xl p-6 shadow-xl md:col-span-12 lg:col-span-5 flex flex-col items-center justify-between min-h-[380px] hover:border-sky-500/20 transition-all">
        <div className="text-center w-full">
          <div className="flex items-center justify-center space-x-1.5 text-sky-400 mb-1">
            <Droplet className="h-5 w-5 fill-sky-500/20 animate-bounce" />
            <h3 className="font-bold text-slate-200">Hydration Barometer</h3>
          </div>
          <p className="text-xs text-slate-450 font-medium">Standard Indian climate advice requires 3.0 Litres</p>
        </div>

        {/* Custom SVG Dynamic Glass Widget */}
        <div className="relative my-6 w-36 h-48 border-4 border-zinc-800 rounded-b-3xl bg-zinc-950 overflow-hidden flex items-end shadow-inner">
          {/* Bubbles */}
          <div className="absolute inset-0 pointer-events-none opacity-20">
            <div className="absolute bottom-5 left-4 w-1.5 h-1.5 bg-blue-450 rounded-full animate-bounce" />
            <div className="absolute bottom-12 right-6 w-2 h-2 bg-blue-450 rounded-full animate-pulse" />
            <div className="absolute bottom-24 left-10 w-1 h-1 bg-blue-450 rounded-full" />
          </div>

          {/* Liquid level */}
          <div 
            className="w-full bg-gradient-to-t from-sky-600 to-sky-400 transition-all duration-700 ease-out flex items-center justify-center"
            style={{ height: `${percentage}%` }}
          >
            {percentage > 10 && (
              <span className="text-neutral-950 text-xs font-black font-mono tracking-wider animate-pulse">
                {percentage}%
              </span>
            )}
          </div>
        </div>

        {/* Current / Budget summary */}
        <div className="text-center">
          <div className="text-2xl font-black text-slate-100 font-mono">
            {totalWaterIntake} <span className="text-sm font-medium text-slate-500">/ {goalWaterIntake} ml</span>
          </div>
          <p className="text-xs text-slate-400 font-bold mt-1">
            {totalWaterIntake >= goalWaterIntake ? '🥇 Daily hydration goal achieved!' : `${goalWaterIntake - totalWaterIntake} ml left to complete goal`}
          </p>
        </div>
      </div>

      {/* Control Logger Column */}
      <div className="space-y-6 md:col-span-12 lg:col-span-7">
        <div className="bg-[#0b0b0b]/90 border border-white/8 rounded-3xl p-6 shadow-xl space-y-4">
          <h3 className="font-bold text-slate-200 text-base">Quick Logs Helper</h3>
          
          <div className="grid grid-cols-2 gap-3" id="quick-water-grids font-sans">
            <button
              id="add-glass-250"
              onClick={() => onAddWater(250)}
              className="group flex flex-col items-center justify-center border border-white/5 bg-zinc-900/40 p-4 rounded-2xl hover:border-sky-500/40 hover:bg-sky-500/5 active:scale-95 transition-all text-slate-200"
            >
              <Droplet className="h-6 w-6 text-sky-400 mb-2 group-hover:scale-110 transition-all pointer-events-none" />
              <span className="text-xs font-bold">1 Standard Glass</span>
              <span className="text-[10px] text-slate-500 font-mono mt-1">+250 ml</span>
            </button>

            <button
              id="add-bottle-500"
              onClick={() => onAddWater(500)}
              className="group flex flex-col items-center justify-center border border-white/5 bg-zinc-900/40 p-4 rounded-2xl hover:border-sky-500/40 hover:bg-sky-500/5 active:scale-95 transition-all text-slate-200"
            >
              <Droplet className="h-7 w-7 text-sky-400 mb-2 group-hover:scale-110 transition-all pointer-events-none fill-sky-500/20" />
              <span className="text-xs font-bold">1 Small Bottle</span>
              <span className="text-[10px] text-slate-500 font-mono mt-1">+500 ml</span>
            </button>

            <button
              id="add-coconut-water"
              onClick={() => onAddWater(300)}
              className="group flex flex-col items-center justify-center border border-white/5 bg-zinc-900/40 p-4 rounded-2xl hover:border-emerald-500/40 hover:bg-emerald-500/5 active:scale-95 transition-all text-slate-200"
            >
              <Zap className="h-6 w-6 text-emerald-400 mb-2 group-hover:scale-110 transition-all pointer-events-none" />
              <span className="text-xs font-bold">Coconut Nectar</span>
              <span className="text-[10px] text-slate-500 font-mono mt-1">+300 ml</span>
            </button>

            <button
              id="add-chai-150"
              onClick={() => onAddWater(150)}
              className="group flex flex-col items-center justify-center border border-white/5 bg-zinc-900/40 p-4 rounded-2xl hover:border-amber-500/40 hover:bg-amber-500/5 active:scale-95 transition-all text-slate-200"
            >
              <Droplet className="h-5 w-5 text-amber-500 mb-2 group-hover:scale-110 transition-all pointer-events-none" />
              <span className="text-xs font-bold">Cutting Chai/Water</span>
              <span className="text-[10px] text-slate-500 font-mono mt-1">+150 ml</span>
            </button>
          </div>

          {/* Custom addition */}
          <form onSubmit={handleCustomAdd} className="flex items-center space-x-2 pt-2">
            <input
              id="custom-water-input"
              type="number"
              min="50"
              max="2000"
              required
              value={customAmount}
              onChange={(e) => setCustomAmount(e.target.value)}
              placeholder="Custom intake (E.g. 750)"
              className="flex-1 bg-zinc-950 text-white border border-white/10 placeholder:text-zinc-500 focus:border-sky-500 focus:bg-zinc-950 rounded-2xl text-xs font-semibold px-4 py-3 outline-none transition-all"
            />
            <button
              id="add-custom-water-btn"
              type="submit"
              className="bg-sky-600 hover:bg-sky-700 text-white p-3 rounded-2xl transition-all cursor-pointer shadow-md"
            >
              <Plus className="h-5 w-5" />
            </button>
          </form>
        </div>

        {/* Logs List Container */}
        <div className="bg-[#0b0b0b]/90 border border-white/8 rounded-3xl p-6 shadow-xl">
          <h3 className="font-bold text-slate-205 mb-4 text-base">Today&apos;s Hydration Stamps</h3>

          {waterLogs.length === 0 ? (
            <div className="text-center py-8 bg-zinc-950/40 rounded-2xl border border-dashed border-white/10">
              <Droplet className="h-8 w-8 text-slate-600 mx-auto mb-2" />
              <p className="text-xs font-bold text-slate-400">No hydration registered today.</p>
              <p className="text-[10px] text-slate-500 mt-1">Start tracking to shield metabolic filters under high-temperature climates.</p>
            </div>
          ) : (
            <div className="divide-y divide-white/5 max-h-48 overflow-y-auto pr-1" id="water-log-list">
              {[...waterLogs].reverse().map((log) => {
                const date = new Date(log.loggedAt);
                const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

                return (
                  <div key={log.id} className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-sky-500/10 rounded-xl text-sky-400 border border-sky-500/20">
                        <Droplet className="h-4 w-4 fill-sky-500/20" />
                      </div>
                      <div>
                        <span className="text-sm font-bold text-slate-205">{log.amountMl} ml</span>
                        <span className="text-[10px] text-slate-500 block font-mono">{timeStr}</span>
                      </div>
                    </div>
                    <button
                      id={`delete-water-${log.id}`}
                      onClick={() => onRemoveWater(log.id)}
                      className="text-slate-500 hover:text-rose-400 p-1.5 rounded-lg hover:bg-white/5 transition-all cursor-pointer"
                      title="Remove record"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
