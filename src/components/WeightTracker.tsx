/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { WeightCheckpoint } from '../types';
import { Scale, Target, TrendingDown, Plus, Trash2, Calendar } from 'lucide-react';

interface WeightTrackerProps {
  checkpoints: WeightCheckpoint[];
  goalWeight: number;
  onAddCheckpoint: (weight: number, dateStr: string) => void;
  onRemoveCheckpoint: (id: string) => void;
}

export default function WeightTracker({
  checkpoints,
  goalWeight,
  onAddCheckpoint,
  onRemoveCheckpoint,
}: WeightTrackerProps) {
  const [weightInput, setWeightInput] = useState<string>('');
  const [dateInput, setDateInput] = useState<string>(new Date().toISOString().split('T')[0]);

  const currentWeight = checkpoints.length > 0 ? checkpoints[checkpoints.length - 1].weightKg : 70;
  const initialWeight = checkpoints.length > 1 ? checkpoints[0].weightKg : currentWeight;
  const difference = initialWeight - currentWeight;

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(weightInput);
    if (parsed && parsed >= 30 && parsed <= 250) {
      onAddCheckpoint(parsed, dateInput);
      setWeightInput('');
    }
  };

  // Helper to draw a pixel-perfect customized SVG line chart trend
  const renderTrendChart = () => {
    if (checkpoints.length < 2) {
      return (
        <div className="flex flex-col items-center justify-center h-48 bg-zinc-950/40 rounded-2xl border border-dashed border-white/10">
          <Scale className="h-8 w-8 text-slate-600 mb-2" />
          <p className="text-xs font-bold text-slate-400">Need at least 2 checkpoints to generate trend.</p>
          <p className="text-[10px] text-slate-500 mt-1">Log weigh-ins periodically to display your athletic trajectory.</p>
        </div>
      );
    }

    // Sort logs chronologically for correct path drawing
    const sorted = [...checkpoints].sort((a, b) => new Date(a.loggedAt).getTime() - new Date(b.loggedAt).getTime());

    const weights = sorted.map(c => c.weightKg);
    const minW = Math.min(...weights, goalWeight) - 2;
    const maxW = Math.max(...weights, goalWeight) + 2;
    const wRange = maxW - minW || 1;

    // SVG parameters
    const svgWidth = 500;
    const svgHeight = 200;
    const paddingLeft = 40;
    const paddingRight = 20;
    const paddingTop = 20;
    const paddingBottom = 30;

    const chartW = svgWidth - paddingLeft - paddingRight;
    const chartH = svgHeight - paddingTop - paddingBottom;

    // Get (x, y) coordinates for each checkpoint
    const points = sorted.map((c, idx) => {
      const x = paddingLeft + (idx / (sorted.length - 1)) * chartW;
      const y = paddingTop + chartH - ((c.weightKg - minW) / wRange) * chartH;
      return { x, y, weight: c.weightKg, date: c.loggedAt };
    });

    // Draw lines
    let linePath = '';
    points.forEach((pt, idx) => {
      if (idx === 0) {
        linePath += `M ${pt.x} ${pt.y}`;
      } else {
        linePath += ` L ${pt.x} ${pt.y}`;
      }
    });

    // Draw standard goal horizontal guide line
    const goalY = paddingTop + chartH - ((goalWeight - minW) / wRange) * chartH;
    const isGoalInBounds = goalY >= paddingTop && goalY <= (paddingTop + chartH);

    return (
      <div className="w-full overflow-x-auto bg-zinc-950/40 p-4 border border-white/5 rounded-3xl" id="weight-trend-canvas-panel animate-fade-in">
        <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full min-w-[450px] overflow-visible">
          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
            const hY = paddingTop + ratio * chartH;
            const wLabel = (minW + (1 - ratio) * wRange).toFixed(1);
            return (
              <g key={i} className="opacity-30">
                <line 
                  x1={paddingLeft} 
                  y1={hY} 
                  x2={svgWidth - paddingRight} 
                  y2={hY} 
                  stroke="rgba(255, 255, 255, 0.15)" 
                  strokeWidth="1" 
                  strokeDasharray="4 4" 
                />
                <text 
                  x={paddingLeft - 8} 
                  y={hY + 3} 
                  textAnchor="end" 
                  fontSize="9" 
                  className="fill-slate-400 font-mono font-bold"
                >
                  {wLabel}
                </text>
              </g>
            );
          })}

          {/* Goal guidance line */}
          {isGoalInBounds && (
            <g className="opacity-90">
              <line 
                x1={paddingLeft} 
                y1={goalY} 
                x2={svgWidth - paddingRight} 
                y2={goalY} 
                stroke="#10b981" 
                strokeWidth="1.5" 
                strokeDasharray="2 2"
              />
              <text 
                x={svgWidth - paddingRight - 4} 
                y={goalY - 4} 
                textAnchor="end" 
                fontSize="8" 
                className="fill-emerald-400 font-extrabold tracking-wider"
              >
                GOAL: {goalWeight} kg
              </text>
            </g>
          )}

          {/* Trend Polyline */}
          <path 
            className="text-indigo-400" 
            d={linePath} 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="3" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
          />

          {/* Glowing gradients under weight curve */}
          {points.length > 0 && (
            <path
              d={`${linePath} L ${points[points.length - 1].x} ${paddingTop + chartH} L ${points[0].x} ${paddingTop + chartH} Z`}
              fill="url(#weight-glow-gradient)"
              opacity="0.15"
            />
          )}

          {/* Highlights dots represent each point */}
          {points.map((pt, idx) => (
            <g key={idx}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r="5"
                className="fill-indigo-500 stroke-zinc-950 stroke-2 hover:r-7 transition-all cursor-crosshair shadow-sm"
              />
              {/* Value prompt above point */}
              <text
                x={pt.x}
                y={pt.y - 8}
                textAnchor="middle"
                fontSize="9"
                className="fill-white font-mono font-bold"
              >
                {pt.weight}
              </text>
              {/* Date ticks along x-axis */}
              <text
                x={pt.x}
                y={svgHeight - 10}
                textAnchor="middle"
                fontSize="8"
                className="fill-slate-500 font-semibold font-sans"
              >
                {pt.date.split('-').slice(1, 3).join('/')}
              </text>
            </g>
          ))}

          {/* Definitions */}
          <defs>
            <linearGradient id="weight-glow-gradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#4f46e5" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    );
  };

  return (
    <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-6 animate-fade-in" id="weight-panel-frame">
      {/* Dynamic Summary Stats Column */}
      <div className="md:col-span-12 lg:col-span-4 space-y-6">
        <div className="bg-[#0b0b0b]/90 border border-white/8 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-450 uppercase tracking-wider">Metrics</span>
            <Scale className="h-5 w-5 text-indigo-400" />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-zinc-950 border border-white/5 p-3 rounded-2xl">
              <span className="text-[10px] text-slate-500 block uppercase tracking-wider font-bold">Active Weight</span>
              <span className="text-xl font-bold text-slate-200 font-mono">{currentWeight} kg</span>
            </div>
            <div className="bg-zinc-950 border border-white/5 p-3 rounded-2xl">
              <span className="text-[10px] text-slate-500 block uppercase tracking-wider font-bold">Goal Weight</span>
              <span className="text-xl font-bold text-slate-200 font-mono">{goalWeight} kg</span>
            </div>
          </div>

          <div className="bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-2xl flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Target className="h-4 w-4 text-emerald-450" />
              <span className="text-xs font-bold text-slate-300">Remaining Deficit</span>
            </div>
            <span className="text-sm font-black text-emerald-400 font-mono">
              {Math.abs(Number((currentWeight - goalWeight).toFixed(1)))} kg
            </span>
          </div>

          {difference !== 0 && (
            <div className="bg-indigo-500/10 border border-indigo-500/20 p-3 rounded-2xl flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <TrendingDown className="h-4 w-4 text-indigo-400" />
                <span className="text-xs font-bold text-slate-300">Historic Change</span>
              </div>
              <span className="text-sm font-black text-indigo-400 font-mono">
                {difference > 0 ? `-${difference.toFixed(1)} kg` : `+${Math.abs(difference).toFixed(1)} kg`}
              </span>
            </div>
          )}
        </div>

        {/* Input Trigger */}
        <div className="bg-[#0b0b0b]/90 border border-white/8 rounded-3xl p-6 shadow-xl">
          <h3 className="font-bold text-slate-200 text-sm mb-3">Add Weight Stat</h3>
          <form onSubmit={handleAddSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1" htmlFor="weight-input">
                  Weight (kg)
                </label>
                <input
                  id="weight-input"
                  type="number"
                  step="0.1"
                  min="30"
                  max="250"
                  required
                  value={weightInput}
                  onChange={(e) => setWeightInput(e.target.value)}
                  placeholder="e.g. 74.5"
                  className="w-full bg-zinc-950 border border-white/10 placeholder:text-zinc-650 focus:border-indigo-500 focus:bg-zinc-950 rounded-2xl text-xs font-bold p-3 outline-none transition-all text-center text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1" htmlFor="weight-date-input">
                  Log Date
                </label>
                <div className="relative">
                  <input
                    id="weight-date-input"
                    type="date"
                    required
                    value={dateInput}
                    onChange={(e) => setDateInput(e.target.value)}
                    className="w-full bg-zinc-950 border border-white/10 focus:border-indigo-500 focus:bg-zinc-950 rounded-2xl text-[10px] font-semibold p-3 outline-none transition-all text-white"
                  />
                </div>
              </div>
            </div>

            <button
              id="submit-weight-btn"
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs py-3 rounded-2xl transition-all shadow-md cursor-pointer text-center"
            >
              Add Checkpoint
            </button>
          </form>
        </div>
      </div>

      {/* SVG Canvas Trend Column */}
      <div className="md:col-span-12 lg:col-span-8 space-y-6">
        <div className="bg-[#0b0b0b]/90 border border-white/8 rounded-3xl p-6 shadow-xl space-y-4">
          <h3 className="font-bold text-slate-200 text-base">Weight Progress Path</h3>
          {renderTrendChart()}
        </div>

        {/* Historic logs mapping */}
        <div className="bg-[#0b0b0b]/90 border border-white/8 rounded-3xl p-6 shadow-xl text-slate-100">
          <h4 className="font-bold text-sm mb-4 text-slate-200">Historical Measurements</h4>
          
          {checkpoints.length === 0 ? (
            <p className="text-xs text-slate-500 italic text-center py-4">No checkpoints logged yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-48 overflow-y-auto pr-1" id="weight-history-scroller animate-fade-in">
              {[...checkpoints].reverse().map((chk) => (
                <div key={chk.id} className="bg-zinc-950/60 border border-white/5 p-3 rounded-2xl flex items-center justify-between hover:border-white/10 transition-all">
                  <div className="flex items-center space-x-3.5">
                    <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-xl border border-indigo-500/20">
                      <Scale className="h-4.5 w-4.5" />
                    </div>
                    <div>
                      <span className="font-bold text-sm font-mono text-slate-200">{chk.weightKg} kg</span>
                      <span className="text-[10px] text-slate-500 block font-semibold flex items-center mt-0.5">
                        <Calendar className="h-3 w-3 mr-1 text-slate-500" /> {chk.loggedAt}
                      </span>
                    </div>
                  </div>
                  <button
                    id={`delete-weight-checkpoint-${chk.id}`}
                    onClick={() => onRemoveCheckpoint(chk.id)}
                    className="text-slate-500 hover:text-rose-400 p-1.5 rounded-lg hover:bg-white/5 transition-all cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
