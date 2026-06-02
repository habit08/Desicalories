/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Nutrient types
export interface MicronutrientInfo {
  amount: number;
  unit: string;
  rda: number; // Daily Recommended Allowance
  benefits: string;
  symptoms: string;
  indianSources: string[];
}

export interface Micronutrients {
  // Vitamins
  vitaminA: MicronutrientInfo; // mcg
  vitaminC: MicronutrientInfo; // mg
  vitaminD: MicronutrientInfo; // mcg or IU (using mcg, 1mcg = 40 IU)
  vitaminE: MicronutrientInfo; // mg
  vitaminK: MicronutrientInfo; // mcg
  vitaminB1: MicronutrientInfo; // mg (Thiamine)
  vitaminB2: MicronutrientInfo; // mg (Riboflavin)
  vitaminB3: MicronutrientInfo; // mg (Niacin)
  vitaminB6: MicronutrientInfo; // mg (Pyridoxine)
  vitaminB9: MicronutrientInfo; // mcg (Folic Acid)
  vitaminB12: MicronutrientInfo; // mcg
  
  // Minerals
  calcium: MicronutrientInfo; // mg
  iron: MicronutrientInfo; // mg
  magnesium: MicronutrientInfo; // mg
  zinc: MicronutrientInfo; // mg
  potassium: MicronutrientInfo; // mg
  sodium: MicronutrientInfo; // mg
  phosphorus: MicronutrientInfo; // mg
}

export interface FoodItem {
  id: string;
  name: string;
  category: 'Homemade Staple' | 'Regional Specialty' | 'Restaurant Meal' | 'Street Food' | 'Beverage' | 'Other';
  region?: 'North' | 'South' | 'East' | 'West' | 'National';
  servingUnit: string; // e.g. "katori", "piece", "roti", "plate", "cup", "grams"
  servingSize: number; // standard serving in grams or pieces
  calories: number; // per standard serving unit
  protein: number; // in grams per standard unit
  carbs: number; // in grams per standard unit
  fat: number; // in grams per standard unit
  fiber?: number; // in grams
  micronutrients: Micronutrients;
  description?: string;
  popularInCuisine?: string;
}

export interface LoggedMealItem {
  id: string;
  foodId: string;
  name: string;
  category: string;
  servings: number; // e.g. 1.5 katoris
  calories: number; // calculated total
  protein: number; // calculated total
  carbs: number; // calculated total
  fat: number; // calculated total
  fiber: number; // calculated total
  micronutrients: Micronutrients; // calculated total
  loggedAt: string; // ISO String timestamp
  mealType: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snacks';
}

export interface WaterLog {
  id: string;
  amountMl: number;
  loggedAt: string;
}

export interface WeightCheckpoint {
  id: string;
  weightKg: number;
  loggedAt: string; // date string YYYY-MM-DD
}

export interface UserProfile {
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  activityLevel: 'Sedentary' | 'Lightly Active' | 'Moderately Active' | 'Very Active';
  weightKg: number;
  heightCm: number;
  goalWeightKg: number;
  healthGoal: 'Maintain' | 'Weight Loss' | 'Muscle Gain' | 'Diabetic Friendly' | 'Hypertension Control';
  rdaCategory: 'Adult Male' | 'Adult Female' | 'Pregnancy / Lactating';
  dailyCalorieBudget: number;
}

export interface NutrientDeficiencyAlert {
  nutrientName: string;
  percentage: number;
  symptoms: string;
  benefit: string;
  topFoods: string[];
  severity: 'low' | 'medium' | 'high';
}

export interface AIAnalysisResult {
  foodName: string;
  portionEstimate: string;
  estimatedWeightGrams: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  confidence: number;
  micronutrientsBreakdown: {
    [key: string]: { amount: number; percentageOfRda: number };
  };
  explanation: string;
  healthSuitabilityMessage: string;
}
