/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { UserProfile, LoggedMealItem, WaterLog, WeightCheckpoint } from './types';
import Dashboard from './components/Dashboard';
import MealTracker from './components/MealTracker';
import WaterTracker from './components/WaterTracker';
import WeightTracker from './components/WeightTracker';
import AIRecommendations from './components/AIRecommendations';
import ProfileSettings from './components/ProfileSettings';

// Lucide icons
import { 
  Flame, Utensils, Droplet, Scale, Sparkles, User, Heart, AlertCircle, RefreshCw
} from 'lucide-react';

// Bootstrap initial profiles
const DEFAULT_PROFILE: UserProfile = {
  name: 'Aarav Sharma',
  age: 28,
  gender: 'Male',
  activityLevel: 'Moderately Active',
  weightKg: 74.0,
  heightCm: 175,
  goalWeightKg: 70.0,
  healthGoal: 'Weight Loss',
  rdaCategory: 'Adult Male',
  dailyCalorieBudget: 1950
};

// Bootstrap pre-loaded historical weight milestones so chart fits beautifully immediately
const INITIAL_WEIGHT_LOGS: WeightCheckpoint[] = [
  { id: 'w1', weightKg: 76.8, loggedAt: '2026-05-15' },
  { id: 'w2', weightKg: 75.9, loggedAt: '2026-05-22' },
  { id: 'w3', weightKg: 74.8, loggedAt: '2026-05-29' },
  { id: 'w4', weightKg: 74.0, loggedAt: '2026-06-02' }
];

export default function App() {
  // Navigation active tab State
  const [activeTab, setActiveTab] = useState<'dashboard' | 'meals' | 'hydration' | 'coach' | 'settings'>('dashboard');

  // Core Persistent State Hook setups
  const [profile, setProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('aahar_profile_v2');
    return saved ? JSON.parse(saved) : DEFAULT_PROFILE;
  });

  const [loggedMeals, setLoggedMeals] = useState<LoggedMealItem[]>(() => {
    const saved = localStorage.getItem('aahar_meals_v2');
    if (saved) {
      const parsed: LoggedMealItem[] = JSON.parse(saved);
      // Filter logs strictly for the current calendar date to isolate nutrition
      const todayStr = new Date().toISOString().split('T')[0];
      return parsed.filter(item => item.loggedAt.startsWith(todayStr));
    }
    return [];
  });

  const [waterLogs, setWaterLogs] = useState<WaterLog[]>(() => {
    const saved = localStorage.getItem('aahar_water_v2');
    if (saved) {
      const parsed: WaterLog[] = JSON.parse(saved);
      const todayStr = new Date().toISOString().split('T')[0];
      return parsed.filter(item => item.loggedAt.startsWith(todayStr));
    }
    return [];
  });

  const [weightCheckpoints, setWeightCheckpoints] = useState<WeightCheckpoint[]>(() => {
    const saved = localStorage.getItem('aahar_weights_v2');
    return saved ? JSON.parse(saved) : INITIAL_WEIGHT_LOGS;
  });

  // Serialization effects
  useEffect(() => {
    localStorage.setItem('aahar_profile_v2', JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem('aahar_meals_v2', JSON.stringify(loggedMeals));
  }, [loggedMeals]);

  useEffect(() => {
    localStorage.setItem('aahar_water_v2', JSON.stringify(waterLogs));
  }, [waterLogs]);

  useEffect(() => {
    localStorage.setItem('aahar_weights_v2', JSON.stringify(weightCheckpoints));
  }, [weightCheckpoints]);

  // Meal tracking updates
  const handleAddMealLog = (newLog: LoggedMealItem) => {
    setLoggedMeals(prev => [...prev, newLog]);
  };

  const handleRemoveMealLog = (id: string) => {
    setLoggedMeals(prev => prev.filter(m => m.id !== id));
  };

  // Water tracking actions
  const handleAddWater = (amountMl: number) => {
    const newLog: WaterLog = {
      id: Math.random().toString(36).substring(7),
      amountMl,
      loggedAt: new Date().toISOString()
    };
    setWaterLogs(prev => [...prev, newLog]);
  };

  const handleRemoveWater = (id: string) => {
    setWaterLogs(prev => prev.filter(w => w.id !== id));
  };

  // Weight tracking actions
  const handleAddCheckpoint = (weight: number, dateStr: string) => {
    const newChk: WeightCheckpoint = {
      id: Math.random().toString(36).substring(7),
      weightKg: weight,
      loggedAt: dateStr
    };
    // If exact date exists, overwrite, otherwise append
    setWeightCheckpoints(prev => {
      const cleaned = prev.filter(c => c.loggedAt !== dateStr);
      return [...cleaned, newChk].sort((a, b) => new Date(a.loggedAt).getTime() - new Date(b.loggedAt).getTime());
    });
  };

  const handleRemoveCheckpoint = (id: string) => {
    setWeightCheckpoints(prev => prev.filter(c => c.id !== id));
  };

  // dynamic leftover calorie targets feed for AI recommend actions
  const totalCaloriesLogged = loggedMeals.reduce((sum, m) => sum + m.calories, 0);
  const leftoverBudget = profile.dailyCalorieBudget - totalCaloriesLogged;

  // Calculate deficient nutrients list today (< 50% RDA target) to trigger AI recommend focusing targets
  // Calculate which micro indexes are lacking today
  const unmetNutrientsDetailedList: string[] = [];
  const microTot: { [key: string]: number } = {};
  
  // standard list keys
  const microKeys = ['vitaminA', 'vitaminC', 'vitaminD', 'vitaminE', 'vitaminK', 'vitaminB1', 'vitaminB2', 'vitaminB3', 'vitaminB6', 'vitaminB9', 'vitaminB12', 'calcium', 'iron', 'magnesium', 'zinc', 'potassium', 'sodium', 'phosphorus'];
  
  microKeys.forEach(k => {
    microTot[k] = 0;
  });

  loggedMeals.forEach(item => {
    microKeys.forEach(k => {
      if (item.micronutrients && item.micronutrients[k]) {
        microTot[k] += item.micronutrients[k].amount;
      }
    });
  });

  microKeys.forEach(k => {
    // scale RDA of category target
    let targetRda = 100; // placeholder base
    if (k === 'calcium') targetRda = profile.rdaCategory === 'Pregnancy / Lactating' ? 1200 : 1000;
    else if (k === 'iron') targetRda = profile.rdaCategory === 'Adult Female' ? 29 : (profile.rdaCategory === 'Pregnancy / Lactating' ? 35 : 20);
    else if (k === 'vitaminB9') targetRda = profile.rdaCategory === 'Pregnancy / Lactating' ? 500 : 300;

    const currentPercent = (microTot[k] / targetRda) * 100;
    if (currentPercent < 50) {
      // capitalize formatted name E.g. "vitaminA" -> "Vitamin A"
      let fancyLabel = k.replace('vitamin', 'Vitamin ').replace('calcium', 'Calcium').replace('iron', 'Iron').replace('magnesium', 'Magnesium').replace('zinc', 'Zinc').replace('potassium', 'Potassium').replace('sodium', 'Sodium').replace('phosphorus', 'Phosphorus');
      if (fancyLabel.startsWith('Vitamin B')) {
        fancyLabel = fancyLabel.replace('B1', 'B1 (Thiamine)').replace('B2', 'B2 (Riboflavin)').replace('B3', 'B3 (Niacin)').replace('B9', 'B9 (Folic Acid)');
      }
      unmetNutrientsDetailedList.push(fancyLabel);
    }
  });

  return (
    <div className="min-h-screen bg-[#050505] text-[#f8fafc] flex flex-col font-sans" id="aahar-app-root">
      {/* Premium Header Accent Rail */}
      <nav className="sticky top-0 bg-[#0c0c0c]/90 backdrop-blur-md border-b border-white/10 z-55 shadow-sm px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-transparent">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-emerald-500/10 text-emerald-400 rounded-2xl border border-emerald-500/20">
              <Heart className="h-6 w-6 fill-emerald-500/20 text-emerald-400" />
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-100 tracking-tight flex items-center">
                Aahar <span className="ml-2 text-[10px] font-black uppercase text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded-md tracking-wider">Indian Calorie &amp; Micros</span>
              </h1>
              <p className="text-[10px] text-slate-450 font-semibold tracking-wide">AI-Powered Food &amp; Nutrient Intelligence Portal</p>
            </div>
          </div>

          {/* Tab Selection Navigation Buttons */}
          <div className="flex flex-wrap items-center gap-1 w-full sm:w-auto p-1 rounded-2xl border border-white/5 bg-zinc-900/60" id="nav-tab-rail">
            <button
              id="tab-dashboard"
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'dashboard' ? 'bg-gradient-to-r from-emerald-500 to-emerald-400 text-neutral-950 shadow-md' : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <Flame className="h-4 w-4" />
              <span>Metrics</span>
            </button>

            <button
              id="tab-meals"
              onClick={() => setActiveTab('meals')}
              className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'meals' ? 'bg-gradient-to-r from-emerald-500 to-emerald-400 text-neutral-950 shadow-md' : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <Utensils className="h-4 w-4" />
              <span>Log Meals</span>
            </button>

            <button
              id="tab-hydration"
              onClick={() => setActiveTab('hydration')}
              className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'hydration' ? 'bg-gradient-to-r from-emerald-500 to-emerald-400 text-neutral-950 shadow-md' : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <Droplet className="h-4 w-4" />
              <span>Weight/Water</span>
            </button>

            <button
              id="tab-coach"
              onClick={() => setActiveTab('coach')}
              className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'coach' ? 'bg-gradient-to-r from-emerald-500 to-emerald-400 text-neutral-950 shadow-md' : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <Sparkles className="h-4 w-4" />
              <span>AI Coach</span>
            </button>

            <button
              id="tab-settings"
              onClick={() => setActiveTab('settings')}
              className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'settings' ? 'bg-gradient-to-r from-emerald-500 to-emerald-400 text-neutral-950 shadow-md' : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <User className="h-4 w-4" />
              <span>Settings</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Main Sandbox Workspace area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <Dashboard 
              loggedMeals={loggedMeals} 
              profile={profile} 
            />
          </div>
        )}

        {activeTab === 'meals' && (
          <div className="space-y-6">
            <MealTracker 
              loggedMeals={loggedMeals} 
              onAddMealLog={handleAddMealLog} 
              onRemoveMealLog={handleRemoveMealLog} 
            />
          </div>
        )}

        {activeTab === 'hydration' && (
          <div className="space-y-8 animate-fade-in">
            {/* Water Panel */}
            <div>
              <h2 className="text-xl font-bold text-slate-100 mb-4 px-1">Hydration Tracker</h2>
              <WaterTracker 
                waterLogs={waterLogs} 
                onAddWater={handleAddWater} 
                onRemoveWater={handleRemoveWater} 
              />
            </div>
            
            {/* Divider lines */}
            <div className="h-px bg-white/10" />

            {/* Weight Panel */}
            <div>
              <h2 className="text-xl font-bold text-slate-100 mb-4 px-1">Weight trajectory targets</h2>
              <WeightTracker 
                checkpoints={weightCheckpoints} 
                goalWeight={profile.goalWeightKg} 
                onAddCheckpoint={handleAddCheckpoint} 
                onRemoveCheckpoint={handleRemoveCheckpoint} 
              />
            </div>
          </div>
        )}

        {activeTab === 'coach' && (
          <div className="space-y-6">
            <AIRecommendations 
              profile={profile} 
              leftoverCalories={leftoverBudget > 0 ? leftoverBudget : 0} 
              unmetNutrientsDetailed={unmetNutrientsDetailedList} 
            />
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="space-y-6">
            <ProfileSettings 
              profile={profile} 
              onChangeProfile={(updated) => setProfile(updated)} 
            />
          </div>
        )}
      </main>

      {/* Humble Footer Panel */}
      <footer className="border-t border-white/5 bg-zinc-950/40 py-8 px-6 text-center text-xs text-slate-500 mt-16 font-medium">
        <p>&copy; {new Date().getFullYear()} Aahar Trace Indian Calorie Engine. Engineered for metabolic wellness and detailed micro-nutrient compliance.</p>
        <p className="mt-1.5 text-[10px] text-zinc-650">All data is managed locally and processed securely via Gemini 3.5 on Cloud Run containers behind an Nginx proxy.</p>
      </footer>
    </div>
  );
}
