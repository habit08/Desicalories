/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { UserProfile } from '../types';
import { 
  Sparkles, Loader2, Play, Flame, Leaf, HelpCircle, 
  CheckCircle2, ArrowRight, HeartPulse, ShieldAlert
} from 'lucide-react';

interface AIRecommendationsProps {
  profile: UserProfile;
  leftoverCalories: number;
  unmetNutrientsDetailed: string[]; // List of vitamins/minerals needing fulfillment
}

interface RecommendedMeal {
  mealType: string;
  dishName: string;
  calories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  richIn: string[];
  benefitsExplanation: string;
  recipeQuickTip: string;
}

interface AIRecommendationsResult {
  overallCoachAdvice: string;
  meals: RecommendedMeal[];
}

export default function AIRecommendations({ profile, leftoverCalories, unmetNutrientsDetailed }: AIRecommendationsProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AIRecommendationsResult | null>(null);
  const [isVegetarian, setIsVegetarian] = useState<boolean>(true); // Default to vegetarian

  const handleFetchRecommendations = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/recommendations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          healthGoal: profile.healthGoal,
          rdaCategory: profile.rdaCategory,
          leftoverCalories: leftoverCalories,
          deficientNutrients: unmetNutrientsDetailed,
          isVegetarian: isVegetarian
        }),
      });

      if (!response.ok) {
        const errObj = await response.json();
        throw new Error(errObj.error || 'Server recommendations generation failed.');
      }

      const parsed: AIRecommendationsResult = await response.json();
      setResult(parsed);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Server did not respond with AI recommendations.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in" id="ai-recs-container">
      {/* Diagnostics summary */}
      <div className="bg-[#0b0b0b]/90 border border-white/8 rounded-3xl p-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-md inline-block animate-pulse">
              Today&apos;s AI Diet Coach
            </span>
            <h3 className="font-extrabold text-lg text-slate-100">Custom Meal Planner Suggestions</h3>
            <p className="text-xs text-slate-400">Solve deficiencies dynamically based on leftover targets and your biological settings.</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Diet preferences selector */}
            <div className="flex items-center space-x-2 bg-zinc-950 p-1 rounded-2xl border border-white/5">
              <button
                id="pref-veg"
                onClick={() => setIsVegetarian(true)}
                className={`text-[11px] font-bold px-3 py-1.5 rounded-xl cursor-pointer transition-all ${
                  isVegetarian ? 'bg-gradient-to-r from-emerald-500 to-emerald-400 text-neutral-950 shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
              >
                Veg Only
              </button>
              <button
                id="pref-any"
                onClick={() => setIsVegetarian(false)}
                className={`text-[11px] font-bold px-3 py-1.5 rounded-xl cursor-pointer transition-all ${
                  !isVegetarian ? 'bg-gradient-to-r from-emerald-500 to-emerald-400 text-neutral-950 shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
              >
                Any Diet
              </button>
            </div>

            <button
              id="request-coach-advice"
              onClick={handleFetchRecommendations}
              disabled={loading}
              className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-zinc-800 text-white font-bold text-xs py-3.5 px-6 rounded-2xl transition-all cursor-pointer shadow-md flex items-center justify-center space-x-1.5"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4.5 w-4.5 animate-spin text-white" />
                  <span>Configuring Plates...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4.5 w-4.5 text-white" />
                  <span>Request Custom Recommendations</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Current logged metadata metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 mt-6 border-t border-white/10 text-xs text-white">
          <div className="bg-zinc-955 border border-white/5 bg-[#121212]/40 p-3 rounded-2xl">
            <span className="text-slate-500 block font-bold text-[10px] uppercase tracking-wider mb-0.5">Budget Remaining</span>
            <span className="font-extrabold text-slate-200 font-mono text-base">{leftoverCalories} kcal</span>
          </div>

          <div className="bg-zinc-955 border border-white/5 bg-[#121212]/40 p-3 rounded-2xl">
            <span className="text-slate-500 block font-bold text-[10px] uppercase tracking-wider mb-0.5">Focus Goal</span>
            <span className="font-extrabold text-slate-200 text-xs flex items-center mt-0.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500 mr-1.5 inline-block animate-ping" />
              {profile.healthGoal} ({profile.rdaCategory})
            </span>
          </div>

          <div className="bg-zinc-955 border border-white/5 bg-[#121212]/40 p-3 rounded-2xl">
            <span className="text-slate-500 block font-bold text-[10px] uppercase tracking-wider mb-0.5">Trace Deficiency Gaps</span>
            {unmetNutrientsDetailed.length === 0 ? (
              <span className="font-bold text-emerald-450 text-xs mt-0.5 flex items-center">
                ✓ Balanced Met Today
              </span>
            ) : (
              <span className="font-bold text-rose-400 text-xs mt-0.5 block truncate leading-tight text-ellipsis" title={unmetNutrientsDetailed.join(', ')}>
                ⚠️ {unmetNutrientsDetailed.join(', ')}
              </span>
            )}
          </div>
        </div>

        {error && (
          <div className="mt-4 bg-rose-950/40 border border-rose-500/20 p-4 rounded-xl flex items-start space-x-2 text-rose-300 text-xs">
            <ShieldAlert className="h-5 w-5 text-rose-400 flex-shrink-0 mt-0.5" />
            <div className="space-y-1 animate-fade-in">
              <span className="font-bold">Recommendation Error:</span>
              <p>{error}</p>
            </div>
          </div>
        )}
      </div>

      {/* Loading Placeholder */}
      {loading && (
        <div className="bg-[#0b0b0b]/90 border border-white/8 rounded-3xl p-12 text-center shadow-xl space-y-4 animate-pulse">
          <Loader2 className="h-10 w-10 text-emerald-400 animate-spin mx-auto" />
          <div className="space-y-1.5">
            <h4 className="font-bold text-slate-350 text-sm">Consulting AI Diabetology & Regional Culinary Base</h4>
            <p className="text-xs text-slate-500">Assembling ideal traditional snacks rich in deficient items with healthy parameters...</p>
          </div>
        </div>
      )}

      {/* Recommendations Results list mapping */}
      {result && !loading && (
        <div className="space-y-6 animate-fade-in" id="coach-results-zone">
          {/* Advice bubble */}
          <div className="bg-indigo-950/40 border border-indigo-500/20 text-white rounded-3xl p-6 shadow-xl relative overflow-hidden">
            <div className="relative z-10 space-y-2">
              <h4 className="text-xs font-black uppercase tracking-widest text-indigo-400">Daily Advisory Bulletins</h4>
              <p className="text-sm font-semibold leading-relaxed">&ldquo; {result.overallCoachAdvice} &rdquo;</p>
            </div>
            
            {/* Background design graphics */}
            <div className="absolute right-0 bottom-0 pointer-events-none opacity-5">
              <Sparkles className="h-44 w-44" />
            </div>
          </div>

          <h3 className="font-extrabold text-base text-slate-350">Targeted Indian Plates Suggested</h3>

          {/* Meals layout */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5" id="recommended-meals-catalogue">
            {result.meals.map((meal) => (
              <div 
                key={meal.mealType} 
                className="bg-zinc-900/40 border border-white/5 hover:border-white/12 rounded-3xl p-5 hover:bg-[#121212]/30 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="bg-emerald-500/10 text-emerald-450 border border-emerald-500/25 font-bold text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-lg">
                      {meal.mealType}
                    </span>
                    <span className="font-mono text-xs font-extrabold text-rose-450">
                      {meal.calories} kcal
                    </span>
                  </div>

                  <h4 className="font-black text-slate-100 text-base">{meal.dishName}</h4>

                  {/* Rich indicator flags */}
                  <div className="flex flex-wrap gap-1.5 my-2.5">
                    {meal.richIn.map((nut) => (
                      <span key={nut} className="text-[10px] font-bold text-indigo-300 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-md">
                        + {nut}
                      </span>
                    ))}
                  </div>

                  <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                    {meal.benefitsExplanation}
                  </p>
                </div>

                {/* Recipe modify tip */}
                <div className="bg-emerald-500/5 border border-emerald-500/15 p-3 rounded-2xl text-[11px] text-emerald-300 flex items-start space-x-2 mt-4 leading-relaxed font-semibold">
                  <Leaf className="h-4 w-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                  <span>
                    <span className="font-bold uppercase tracking-wider text-[9px] block text-emerald-400 mb-0.5">Healthy prep tip</span>
                    {meal.recipeQuickTip}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Sourcing warning */}
          <p className="text-[10px] text-slate-500 text-center italic mt-2">
            *Always consult clinical nutritionists for specific systemic issues. These suggestions are algorithm-derived estimations of standard diet targets.
          </p>
        </div>
      )}
    </div>
  );
}
