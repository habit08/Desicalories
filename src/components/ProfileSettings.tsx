/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { UserProfile } from '../types';
import { User, Activity, Flame, ShieldAlert, Heart, Calendar } from 'lucide-react';

interface ProfileSettingsProps {
  profile: UserProfile;
  onChangeProfile: (p: UserProfile) => void;
}

export default function ProfileSettings({ profile, onChangeProfile }: ProfileSettingsProps) {
  const [formData, setFormData] = useState<UserProfile>({ ...profile });
  const [saved, setSaved] = useState(false);

  // Recalculates standard daily calories based on Mifflin-St Jeor formula
  const handleRecalculateBudget = (updated: UserProfile) => {
    // Standard BMR calculation
    let bmr = 0;
    if (updated.gender === 'Male') {
      bmr = 10 * updated.weightKg + 6.25 * updated.heightCm - 5 * updated.age + 5;
    } else {
      bmr = 10 * updated.weightKg + 6.25 * updated.heightCm - 5 * updated.age - 161;
    }

    // Activity multiplier
    let multiplier = 1.2;
    switch (updated.activityLevel) {
      case 'Lightly Active': multiplier = 1.375; break;
      case 'Moderately Active': multiplier = 1.55; break;
      case 'Very Active': multiplier = 1.725; break;
      default: multiplier = 1.2; // Sedentary
    }

    let maintenanceCalories = bmr * multiplier;

    // Adjust based on health goal
    let calBudget = Math.round(maintenanceCalories);
    if (updated.healthGoal === 'Weight Loss') {
      calBudget = Math.round(maintenanceCalories - 500); // 500 kcal deficit
    } else if (updated.healthGoal === 'Muscle Gain') {
      calBudget = Math.round(maintenanceCalories + 300); // 300 kcal surplus
    } else if (updated.healthGoal === 'Diabetic Friendly') {
      calBudget = Math.round(maintenanceCalories - 200); // Light budget restriction
    } else if (updated.healthGoal === 'Hypertension Control') {
      calBudget = Math.round(maintenanceCalories - 100);
    }

    // Lower threshold safety limit
    if (calBudget < 1200) calBudget = 1200;

    return calBudget;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    let val: any = value;
    if (['age', 'weightKg', 'heightCm', 'goalWeightKg', 'dailyCalorieBudget'].includes(name)) {
      val = parseFloat(value) || 0;
    }

    const updatedFormData = { ...formData, [name]: val };
    
    // Auto-update calorie budget on key metrics changes to maintain sensible values
    if (['gender', 'weightKg', 'heightCm', 'age', 'activityLevel', 'healthGoal'].includes(name)) {
      updatedFormData.dailyCalorieBudget = handleRecalculateBudget(updatedFormData);
    }

    setFormData(updatedFormData);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onChangeProfile(formData);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in" id="settings-container">
      <div className="bg-[#0b0b0b]/90 border border-white/8 rounded-3xl p-6 sm:p-8 shadow-xl">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-3 bg-emerald-500/10 rounded-2xl text-emerald-405 border border-emerald-500/20">
            <User className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-100">Your Wellness Profile</h2>
            <p className="text-xs text-slate-400">Configure your daily budgets and Indian dietary guidelines.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Main Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-white">
            <div>
              <label className="block text-xs font-bold text-slate-450 uppercase tracking-wider mb-2" htmlFor="name">
                Name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                value={formData.name}
                onChange={handleChange}
                className="w-full bg-zinc-950 border border-white/10 focus:border-emerald-500 focus:bg-zinc-950 rounded-2xl text-sm font-semibold px-4 py-3 outline-none transition-all"
                placeholder="E.g. Aarav Sharma"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-450 uppercase tracking-wider mb-2" htmlFor="gender">
                Gender Biology / Life Stage
              </label>
              <select
                id="gender"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className="w-full bg-zinc-950 border border-white/10 focus:border-emerald-500 focus:bg-zinc-950 rounded-2xl text-sm font-semibold px-4 py-3 outline-none transition-all cursor-pointer"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-450 uppercase tracking-wider mb-2" htmlFor="age">
                Age
              </label>
              <div className="relative">
                <input
                  id="age"
                  name="age"
                  type="number"
                  min="1"
                  max="120"
                  required
                  value={formData.age}
                  onChange={handleChange}
                  className="w-full bg-zinc-950 border border-white/10 focus:border-emerald-500 focus:bg-zinc-950 rounded-2xl text-sm font-semibold px-4 py-3 pl-10 outline-none transition-all"
                />
                <Calendar className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-500" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-450 uppercase tracking-wider mb-2" htmlFor="rdaCategory">
                RDA Target Setting
              </label>
              <select
                id="rdaCategory"
                name="rdaCategory"
                value={formData.rdaCategory}
                onChange={handleChange}
                className="w-full bg-zinc-950 border border-white/10 focus:border-emerald-500 focus:bg-zinc-950 rounded-2xl text-sm font-semibold px-4 py-3 outline-none transition-all cursor-pointer"
              >
                <option value="Adult Male">Adult Male</option>
                <option value="Adult Female">Adult Female</option>
                <option value="Pregnancy / Lactating">Pregnancy / Lactating (Elevated Folic & Calcium)</option>
              </select>
              <p className="text-[11px] text-slate-500 mt-1">Adjusts daily baseline vitamin & mineral recommendations.</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-450 uppercase tracking-wider mb-2" htmlFor="weightKg">
                Current Weight (kg)
              </label>
              <input
                id="weightKg"
                name="weightKg"
                type="number"
                step="0.1"
                min="30"
                max="250"
                required
                value={formData.weightKg}
                onChange={handleChange}
                className="w-full bg-zinc-950 border border-white/10 focus:border-emerald-500 focus:bg-zinc-950 rounded-2xl text-sm font-semibold px-4 py-3 outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-450 uppercase tracking-wider mb-2" htmlFor="goalWeightKg">
                Goal Weight (kg)
              </label>
              <input
                id="goalWeightKg"
                name="goalWeightKg"
                type="number"
                step="0.1"
                min="30"
                max="250"
                required
                value={formData.goalWeightKg}
                onChange={handleChange}
                className="w-full bg-zinc-950 border border-white/10 focus:border-emerald-500 focus:bg-zinc-950 rounded-2xl text-sm font-semibold px-4 py-3 outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-450 uppercase tracking-wider mb-2" htmlFor="heightCm">
                Height (cm)
              </label>
              <input
                id="heightCm"
                name="heightCm"
                type="number"
                min="100"
                max="250"
                required
                value={formData.heightCm}
                onChange={handleChange}
                className="w-full bg-zinc-950 border border-white/10 focus:border-emerald-500 focus:bg-zinc-950 rounded-2xl text-sm font-semibold px-4 py-3 outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-450 uppercase tracking-wider mb-2" htmlFor="activityLevel">
                Activity Level
              </label>
              <div className="relative">
                <select
                  id="activityLevel"
                  name="activityLevel"
                  value={formData.activityLevel}
                  onChange={handleChange}
                  className="w-full bg-zinc-950 border border-white/10 focus:border-emerald-500 focus:bg-zinc-950 rounded-2xl text-sm font-semibold px-4 py-3 pl-10 outline-none transition-all cursor-pointer"
                >
                  <option value="Sedentary">Sedentary (Office/Desk job)</option>
                  <option value="Lightly Active">Lightly Active (1-3 days light exercise)</option>
                  <option value="Moderately Active">Moderately Active (3-5 days intense workout)</option>
                  <option value="Very Active">Very Active (Heavy physical activity)</option>
                </select>
                <Activity className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-500 pointer-events-none" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-450 uppercase tracking-wider mb-2" htmlFor="healthGoal">
                Dietary & Health Goal
              </label>
              <div className="relative">
                <select
                  id="healthGoal"
                  name="healthGoal"
                  value={formData.healthGoal}
                  onChange={handleChange}
                  className="w-full bg-zinc-950 border border-white/10 focus:border-emerald-500 focus:bg-zinc-950 rounded-2xl text-sm font-semibold px-4 py-3 pl-10 outline-none transition-all cursor-pointer"
                >
                  <option value="Maintain">Maintain Balance</option>
                  <option value="Weight Loss">Weight Loss (Calorie Deficit)</option>
                  <option value="Muscle Gain">Muscle Gain (High Protein Surplus)</option>
                  <option value="Diabetic Friendly">Diabetic-Safe (Complex Carb, Low GI)</option>
                  <option value="Hypertension Control">Hypertension Management (Low Salt/Sodium)</option>
                </select>
                <Heart className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400 pointer-events-none" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-rose-450 uppercase tracking-wider mb-2 flex items-center" htmlFor="dailyCalorieBudget">
                <Flame className="h-4.5 w-4.5 mr-1.5 text-rose-500 animate-pulse" /> Daily Calorie Budget (kcal)
              </label>
              <input
                id="dailyCalorieBudget"
                name="dailyCalorieBudget"
                type="number"
                min="1000"
                max="6000"
                required
                value={formData.dailyCalorieBudget}
                onChange={handleChange}
                className="w-full bg-rose-500/5 border border-rose-500/20 focus:border-rose-500 focus:bg-zinc-950 rounded-2xl text-sm font-bold text-rose-450 px-4 py-3 outline-none transition-all"
              />
              <p className="text-[11px] text-slate-500 mt-1">Recalculated automatically, but customizable.</p>
            </div>
          </div>

          {/* Goal Advisory Panel */}
          <div className="bg-zinc-950 border border-white/5 rounded-2xl p-4 flex items-start space-x-3 shadow-inner">
            <ShieldAlert className="h-5 w-5 text-emerald-450 mt-0.5 flex-shrink-0 animate-pulse" />
            <div className="text-xs text-slate-300 space-y-1">
              <span className="font-extrabold text-slate-200">Customized Nutrient Framework Active:</span>
              {formData.healthGoal === 'Diabetic Friendly' && (
                <p>Focusing macro splits on reduced quick sugars. Recommended: Fiber carbs from Oats, Chana, and Millet-based grains.</p>
              )}
              {formData.healthGoal === 'Hypertension Control' && (
                <p>Daily sodium intake cap drops to 1500mg. Street foods should be tracked carefully due to heavy papad/pickle salt loads.</p>
              )}
              {formData.rdaCategory === 'Pregnancy / Lactating' && (
                <p>Calcium target raised to 1200mg and Folate raised to 500mcg to bolster healthy organic development.</p>
              )}
              {formData.healthGoal === 'Weight Loss' && (
                <p>Calorie target optimized with a 500 kcal safe reduction. Focus logging is on maintaining elevated vegetable fibers for natural satiety.</p>
              )}
              {formData.healthGoal === 'Muscle Gain' && (
                <p>Macros focus switches to lean pulses, paneer digests, and roasted protein. Standard protein target escalated to 1.6g per pound of body mass.</p>
              )}
              {formData.healthGoal === 'Maintain' && (
                <p>Balanced Indian lifestyle profile. Ensure equal representation of Moong Dals, leafy greens, curd probiotic, and active grains.</p>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:justify-end gap-3 pt-2">
            <button
              id="save-profile"
              type="submit"
              className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm px-8 py-3.5 rounded-2xl transition-all shadow-md cursor-pointer text-center"
            >
              Save Parameters
            </button>
          </div>

          {saved && (
            <div className="text-center p-3.5 text-xs font-bold text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl animate-fade-in">
              ✓ Fitness profile metrics saved successfully! Dashboard calculations adjusted instantly.
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
