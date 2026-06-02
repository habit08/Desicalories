/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { LoggedMealItem, UserProfile, Micronutrients } from '../types';
import { STANDARD_RDA } from '../data/indianFoods';
import { 
  Flame, Battery, ShieldAlert, Sparkles, ChevronDown, ChevronUp, CheckCircle2, 
  Info, TrendingUp, AlertTriangle, AlertCircle, Heart, Award
} from 'lucide-react';

interface DashboardProps {
  loggedMeals: LoggedMealItem[];
  profile: UserProfile;
}

export default function Dashboard({ loggedMeals, profile }: DashboardProps) {
  const [expandedNutrient, setExpandedNutrient] = useState<string | null>(null);

  // 1. Calculate Tally Intake totals
  let totalCalories = 0;
  let totalProtein = 0;
  let totalCarbs = 0;
  let totalFat = 0;
  let totalFiber = 0;

  // Initialize accumulators in same structure as empty micros
  const microTotals: { [key: string]: number } = {};
  Object.keys(STANDARD_RDA).forEach(k => {
    microTotals[k] = 0;
  });

  loggedMeals.forEach((item) => {
    totalCalories += item.calories;
    totalProtein += item.protein;
    totalCarbs += item.carbs;
    totalFat += item.fat;
    totalFiber += item.fiber;

    Object.keys(STANDARD_RDA).forEach(k => {
      if (item.micronutrients && item.micronutrients[k as keyof Micronutrients]) {
        microTotals[k] += item.micronutrients[k as keyof Micronutrients].amount;
      }
    });
  });

  // 2. Define dynamic Macro daily targets based on Mifflin-St Jeor derived calories
  const calorieBudget = profile.dailyCalorieBudget;
  
  // Custom macronutrient splits based on goals
  let proteinRatio = 0.15; // 15% standard
  let carbsRatio = 0.55;  // 55% standard
  let fatRatio = 0.30;    // 30% standard

  if (profile.healthGoal === 'Muscle Gain') {
    proteinRatio = 0.25;
    carbsRatio = 0.50;
    fatRatio = 0.25;
  } else if (profile.healthGoal === 'Diabetic Friendly') {
    proteinRatio = 0.22;
    carbsRatio = 0.43; // Restricted complex carbs
    fatRatio = 0.35;
  } else if (profile.healthGoal === 'Weight Loss') {
    proteinRatio = 0.20;
    carbsRatio = 0.50;
    fatRatio = 0.30;
  }

  const targetProteinGrams = Math.round((calorieBudget * proteinRatio) / 4);
  const targetCarbsGrams = Math.round((calorieBudget * carbsRatio) / 4);
  const targetFatGrams = Math.round((calorieBudget * fatRatio) / 9);
  const targetFiberGrams = profile.gender === 'Male' ? 38 : 25; // standard guidelines

  // 3. Dynamic RDA Target settings for vitamins/minerals mapping category adjustments
  const getAdjustedRdaValue = (key: string) => {
    const defaultRdaValue = STANDARD_RDA[key as keyof typeof STANDARD_RDA].value;
    
    // Custom Indian health policy triggers
    if (profile.rdaCategory === 'Pregnancy / Lactating') {
      if (key === 'calcium') return 1200; // Increased skeletal support
      if (key === 'vitaminB9') return 500; // Neural tube preventive measures
      if (key === 'iron') return 35; // Increased blood volume
    }

    if (profile.rdaCategory === 'Adult Female') {
      if (key === 'iron') return 29; // Recalculated due to average female cycle demands
    }
    
    return defaultRdaValue;
  };

  // Convert micronutrients totals to percentages are scale them
  const micronutrientsSummary = Object.keys(STANDARD_RDA).map((key) => {
    const meta = STANDARD_RDA[key as keyof typeof STANDARD_RDA];
    const amountLogged = microTotals[key] || 0;
    const rdaTarget = getAdjustedRdaValue(key);
    const percentage = Math.round((amountLogged / rdaTarget) * 100);

    return {
      key,
      name: meta.name,
      amount: amountLogged,
      unit: meta.unit,
      target: rdaTarget,
      percentage,
      benefits: meta.benefits,
      symptoms: meta.symptoms,
      sources: meta.sources,
      type: key.startsWith('vitamin') ? 'Vitamin' : 'Mineral'
    };
  });

  // Calculate left-over caloric budget
  const calorieLeftover = calorieBudget - totalCalories;
  const caloriePercent = Math.min(Math.round((totalCalories / calorieBudget) * 100), 100);

  // 4. Generate dynamic Nutrient Deficiency Alert warnings if intake today falls below 40% threshold
  const activeDeficiencyAlerts = loggedMeals.length > 0 
    ? micronutrientsSummary.filter(m => m.percentage < 40)
    : [];

  const toggleExpandNutrient = (key: string) => {
    setExpandedNutrient(expandedNutrient === key ? null : key);
  };

  return (
    <div className="space-y-6" id="dashboard-wrapper">
      {/* Energy Rings & Macros Row */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6" id="macro-stats-grid">
        
        {/* SVG Dynamic Circular Calories Metric */}
        <div className="bg-[#0b0b0b]/90 border border-white/8 rounded-3xl p-6 shadow-lg md:col-span-4 flex flex-col items-center justify-between text-center min-h-[300px] hover:border-emerald-500/20 transition-all">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-450 tracking-wider">Energy Dashboard</span>
            <h3 className="font-bold text-slate-200 text-sm mt-0.5 animate-fade-in">Calorie Target Progress</h3>
          </div>

          {/* Sizable Gauge Circle */}
          <div className="relative w-36 h-36 flex items-center justify-center my-4">
            <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
              {/* Background dark ring */}
              <circle
                cx="50"
                cy="50"
                r="42"
                fill="transparent"
                stroke="rgba(255, 255, 255, 0.05)"
                strokeWidth="7"
              />
              {/* Foreground animated accent path */}
              <circle
                cx="50"
                cy="50"
                r="42"
                fill="transparent"
                stroke="#10b981"
                strokeWidth="8"
                strokeDasharray="264"
                strokeDashoffset={264 - (264 * Math.min(caloriePercent, 100)) / 100}
                strokeLinecap="round"
                className="transition-all duration-700 ease-out text-emerald-500"
              />
            </svg>
            
            <div className="absolute flex flex-col items-center justify-center">
              <Flame className="h-6 w-6 text-emerald-400 mb-1 animate-pulse" />
              <span className="text-2xl font-black text-slate-100 font-mono tracking-tight">{totalCalories}</span>
              <span className="text-[10px] text-slate-400 font-medium">/ {calorieBudget} kcal</span>
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-xs font-extrabold text-slate-200">
              {calorieLeftover >= 0 ? `${calorieLeftover} kcal remaining` : `${Math.abs(calorieLeftover)} kcal limit surplus`}
            </span>
            <p className="text-[10px] text-slate-500 block font-medium">Derived from Mifflin profile</p>
          </div>
        </div>

        {/* Dynamic Macros Targets Tracker */}
        <div className="bg-[#0b0b0b]/90 border border-white/8 rounded-3xl p-6 shadow-lg md:col-span-8 space-y-4 flex flex-col justify-between hover:border-emerald-500/20 transition-all">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-450 tracking-wider">Macronutrients Split</span>
            <h3 className="font-bold text-slate-200 text-sm">Targets Balance Alignment</h3>
          </div>

          {/* Progress Bars */}
          <div className="space-y-4">
            
            {/* Protein bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-300 flex items-center">
                  <span className="h-2.5 w-2.5 bg-blue-550 rounded-full mr-2" />
                  Protein Grains
                </span>
                <span className="text-slate-250 font-mono font-bold">
                  {totalProtein.toFixed(1)}g <span className="text-slate-500">/ {targetProteinGrams}g</span>
                </span>
              </div>
              <div className="w-full h-3 bg-zinc-900 rounded-full overflow-hidden border border-white/5">
                <div 
                  className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min((totalProtein / targetProteinGrams) * 100, 100)}%` }}
                />
              </div>
            </div>

            {/* Carbohydrates bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-300 flex items-center">
                  <span className="h-2.5 w-2.5 bg-amber-550 rounded-full mr-2" />
                  Carbohydrates (Grains/Sugars)
                </span>
                <span className="text-slate-250 font-mono font-bold">
                  {totalCarbs.toFixed(1)}g <span className="text-slate-500">/ {targetCarbsGrams}g</span>
                </span>
              </div>
              <div className="w-full h-3 bg-zinc-900 rounded-full overflow-hidden border border-white/5">
                <div 
                  className="h-full bg-gradient-to-r from-amber-500 to-orange-600 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min((totalCarbs / targetCarbsGrams) * 100, 100)}%` }}
                />
              </div>
            </div>

            {/* Fat bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-300 flex items-center">
                  <span className="h-2.5 w-2.5 bg-rose-555 rounded-full mr-2" />
                  Fats & Oils (Ghee/Nuts)
                </span>
                <span className="text-slate-250 font-mono font-bold">
                  {totalFat.toFixed(1)}g <span className="text-slate-500">/ {targetFatGrams}g</span>
                </span>
              </div>
              <div className="w-full h-3 bg-zinc-900 rounded-full overflow-hidden border border-white/5">
                <div 
                  className="h-full bg-gradient-to-r from-rose-500 to-pink-600 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min((totalFat / targetFatGrams) * 100, 100)}%` }}
                />
              </div>
            </div>

            {/* Fiber bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-300 flex items-center">
                  <span className="h-2.5 w-2.5 bg-emerald-555 rounded-full mr-2" />
                  Dietary Fiber (Salads/Oats)
                </span>
                <span className="text-slate-250 font-mono font-bold">
                  {totalFiber.toFixed(1)}g <span className="text-slate-500">/ {targetFiberGrams}g</span>
                </span>
              </div>
              <div className="w-full h-3 bg-zinc-900 rounded-full overflow-hidden border border-white/5">
                <div 
                  className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min((totalFiber / targetFiberGrams) * 100, 100)}%` }}
                />
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* ==================== NUTRIENT DEFICIENCY ALERTS PANEL ==================== */}
      {loggedMeals.length > 0 && activeDeficiencyAlerts.length > 0 && (
        <div className="bg-rose-950/20 border border-rose-550/30 rounded-3xl p-6 shadow-lg space-y-4" id="deficiency-alerts-panel">
          <div className="flex items-center space-x-3 mb-1">
            <div className="p-3 bg-rose-500/10 rounded-2xl text-rose-400 border border-rose-500/20">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-100 text-sm">Critical Micronutrient Alert warnings</h3>
              <p className="text-xs text-slate-400">Intake totals are below safe 40% recommended daily parameters today.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {activeDeficiencyAlerts.slice(0, 4).map((alertItem) => {
              return (
                <div 
                  key={alertItem.key} 
                  className="bg-[#120a0b]/80 border border-rose-500/15 p-4 rounded-2xl flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-black text-xs text-rose-400 flex items-center">
                        <AlertCircle className="h-4 w-4 mr-1 text-rose-450" />
                        Extreme {alertItem.name} Deficit ({alertItem.percentage}% met)
                      </span>
                      <span className="text-[10px] font-bold text-slate-405 uppercase tracking-wider font-mono">
                        {alertItem.amount.toFixed(1)} / {alertItem.target} {alertItem.unit}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-300 mt-1 pb-2 border-b border-rose-500/10">
                      <span className="font-bold text-slate-400">Symptoms:</span> {alertItem.symptoms}
                    </p>
                  </div>

                  <div className="pt-2">
                    <span className="text-[10px] font-black text-emerald-400 block uppercase tracking-wider mb-1">Priority Indian Substitutions:</span>
                    <div className="flex flex-wrap gap-1">
                      {alertItem.sources.slice(0, 3).map((src) => (
                        <span key={src} className="text-[9.5px] font-bold bg-zinc-900 text-emerald-300 border border-white/5 px-2 py-0.5 rounded-md">
                          {src}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== COMPLETE MICRONUTRIENT INVENTORY BREAKDOWN ==================== */}
      <div className="bg-[#0b0b0b]/90 border border-white/8 rounded-3xl p-6 shadow-lg space-y-4">
        <div className="flex items-center justify-between border-b pb-4 border-white/10">
          <div>
            <h3 className="font-extrabold text-slate-200 text-sm">Full Bio-Nutrients Analyzer</h3>
            <p className="text-xs text-slate-450">Track and view dynamic daily recommended absorption benchmarks of trace structures.</p>
          </div>
          <Award className="h-5 w-5 text-emerald-400 animate-pulse" />
        </div>

        {/* Grid mapping of 18 trace elements */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" id="micros-audit-grid">
          {micronutrientsSummary.map((nut) => {
            const isExpanded = expandedNutrient === nut.key;
            
            // Progress color mapping
            let progressColor = 'bg-rose-500';
            let textColor = 'text-rose-450';
            if (nut.percentage >= 70) {
              progressColor = 'bg-emerald-500';
              textColor = 'text-emerald-400';
            } else if (nut.percentage >= 40) {
              progressColor = 'bg-amber-500';
              textColor = 'text-amber-400';
            }

            return (
              <div 
                key={nut.key}
                className={`border rounded-2xl p-4 cursor-pointer transition-all ${
                  isExpanded 
                    ? 'border-emerald-500 bg-emerald-500/5 ring-1 ring-emerald-500/40' 
                    : 'border-white/5 hover:border-white/15 hover:bg-white/5 bg-[#121212]/30'
                }`}
                onClick={() => toggleExpandNutrient(nut.key)}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[8px] uppercase font-bold text-slate-500 tracking-wider block mb-0.5">{nut.type}</span>
                    <h4 className="font-extrabold text-slate-200 text-xs">{nut.name}</h4>
                  </div>
                  <div className="text-right">
                    <span className={`text-xs font-black font-mono ${textColor}`}>{nut.percentage}%</span>
                    <span className="text-[9px] text-slate-450 block font-mono font-semibold mt-0.5">
                      {nut.amount.toFixed(1)} / {nut.target}{nut.unit}
                    </span>
                  </div>
                </div>

                {/* Segmented layout progress bar */}
                <div className="w-full h-2 bg-zinc-950 border border-white/5 rounded-xl overflow-hidden mt-3 mb-1.5 animate-fade-in">
                  <div 
                    className={`h-full ${progressColor} transition-all duration-500 rounded-xl`}
                    style={{ width: `${Math.min(nut.percentage, 100)}%` }}
                  />
                </div>

                {/* Micro Expanders with detailed definitions */}
                {isExpanded ? (
                  <div className="mt-3 pt-3 border-t border-white/10 space-y-3 font-sans animate-fade-in text-left">
                    <div className="space-y-0.5">
                      <span className="text-[9px] uppercase font-black text-rose-400 tracking-wider">Deficiency Warning Signals</span>
                      <p className="text-[10px] text-slate-300 leading-relaxed font-semibold">{nut.symptoms}</p>
                    </div>

                    <div className="space-y-0.5">
                      <span className="text-[9px] uppercase font-black text-emerald-400 tracking-wider">Biological Function</span>
                      <p className="text-[10px] text-slate-300 leading-relaxed font-semibold">{nut.benefits}</p>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[9px] uppercase font-black text-indigo-400 tracking-wider block">Top Indian Sourcing Guides</span>
                      <div className="flex flex-wrap gap-1">
                        {nut.sources.map((src) => (
                          <span key={src} className="text-[9.5px] font-bold bg-neutral-900 text-emerald-300 border border-white/5 px-2 py-0.5 rounded-md">
                            {src}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex justify-center text-[9px] font-bold text-emerald-400 pt-1 hover:underline">
                      Click to collapse details
                    </div>
                  </div>
                ) : (
                  <div className="text-[9.5px] font-bold text-slate-500 flex items-center justify-center mt-2.5 hover:text-slate-400">
                    Click to inspect deficiency guide <ChevronDown className="h-3.5 w-3.5 ml-0.5 text-slate-500" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
