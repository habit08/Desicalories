/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FoodItem, Micronutrients, MicronutrientInfo } from '../types';

// Constants for default standard RDA values used in dynamic calculations
export const STANDARD_RDA = {
  vitaminA: { value: 1000, unit: 'mcg', name: 'Vitamin A', benefits: 'Promotes clear eyesight, immune safety, and robust skin repair.', symptoms: 'Night blindness, dry eye tissues, easily caught infections.', sources: ['Carrots', 'Papaya', 'Spinach (Palak)', 'Ghee', 'Egg Yolk'] },
  vitaminC: { value: 80, unit: 'mg', name: 'Vitamin C', benefits: 'Powerful antioxidant, essential for collagen synthesis, skin health, and iron absorption.', symptoms: 'Bleeding or swollen gums, slow wound healing, skin spot bruising.', sources: ['Amla (Gooseberry)', 'Lemon', 'Guava', 'Oranges', 'Coriander leaves'] },
  vitaminD: { value: 15, unit: 'mcg', name: 'Vitamin D', benefits: 'Crucial for calcium absorption, strong skeletal structures, and mood optimization.', symptoms: 'Soft/brittle bones, body aches, constant fatigue, slow skeletal repair.', sources: ['Fortified Milk', 'Butter', 'Ghee', 'Mushrooms', 'Egg Yolk', 'Sunlight exposure'] },
  vitaminE: { value: 15, unit: 'mg', name: 'Vitamin E', benefits: 'Shields cells from oxidative damage, and maintains luminous hair and skin wellness.', symptoms: 'Muscle weakness, tingling nerves, fragile immune response.', sources: ['Almonds (Badam)', 'Sunflower Oils', 'Spinach', 'Mustard oil', 'Peanuts'] },
  vitaminK: { value: 55, unit: 'mcg', name: 'Vitamin K', benefits: 'Sustains optimal blood coagulation pathways and builds calcium-bound bone matrix.', symptoms: 'Excessive bruising, heavy nosebleeds, weak bone minerals.', sources: ['Spinach (Palak)', 'Mustard Greens (Sarson)', 'Fenugreek leaves (Methi)', 'Cabbage'] },
  vitaminB1: { value: 1.4, unit: 'mg', name: 'Vitamin B1 (Thiamine)', benefits: 'Transforms glucose into active muscular and cerebral energy.', symptoms: 'Muscle fatigue, rapid heartbeat, brain fog, or Beriberi signals.', sources: ['Whole wheat flour', 'Peanuts', 'Lentils (Dals)', 'Brown rice', 'Sesame seeds'] },
  vitaminB2: { value: 1.6, unit: 'mg', name: 'Vitamin B2 (Riboflavin)', benefits: 'Fuels cellular respiration, cellular metabolism, and vision clarity.', symptoms: 'Cracks at the mouth corners, swollen red tongue, irritated eyes.', sources: ['Curd (Dahi)', 'Paneer', 'Cow Milk', 'Green leafy vegetables', 'Almonds'] },
  vitaminB3: { value: 16, unit: 'mg', name: 'Vitamin B3 (Niacin)', benefits: 'Keeps nerves firing cleanly, aids digestion, and keeps skin healthy.', symptoms: 'Indigestion, rough scaly skin rash, confusion or energy drains.', sources: ['Peanuts', 'Whole Wheat', 'Legumes', 'Chicken curry', 'Mushrooms'] },
  vitaminB6: { value: 2.0, unit: 'mg', name: 'Vitamin B6', benefits: 'Supports synthesis of red blood cells, neurotransmitters, and antibody responses.', symptoms: 'Irritability, muscle twitches, morning sluggishness, anemia.', sources: ['Bananas', 'Chickpeas (Kala Chana)', 'Potatoes', 'Whole cereals', 'Garlic'] },
  vitaminB9: { value: 300, unit: 'mcg', name: 'Vitamin B9 (Folate)', benefits: 'Vital for DNA formatting, red blood cell growth, and healthy fetal gestation.', symptoms: 'Tiredness, mouth ulcers, graying hair, poor focus, folate-deficiency anemia.', sources: ['Spinach', 'Lentils (Moong/Arhar)', 'Bengal gram (Chana)', 'Broccoli', 'Oranges'] },
  vitaminB12: { value: 2.2, unit: 'mcg', name: 'Vitamin B12', benefits: 'Maintains myelin sheath around nerves, DNA health, and blood regeneration.', symptoms: 'Tingling hands/feet, numbness, constant exhaustion, pale lips.', sources: ['Curd (Dahi)', 'Ghee', 'Paneer', 'Cow Milk', 'Fortified oats', 'Eggs'] },
  calcium: { value: 1000, unit: 'mg', name: 'Calcium', benefits: 'Formulates dense bone layers, teeth structures, and manages muscular contractions.', symptoms: 'Frequent muscle spasms, brittle nails, aching joints, tooth decay.', sources: ['Cow Milk', 'Curd', 'Paneer', 'Ragi (Finger Millet)', 'Sesame seeds', 'White Chana'] },
  iron: { value: 20, unit: 'mg', name: 'Iron', benefits: 'Creates hemoglobin to carry oxygen to cells, resolving daily fatigue.', symptoms: 'Severe lack of energy, pale skin, cold extremities, breathlessness.', sources: ['Spinach (Palak)', 'Jaggery (Gur)', 'Pomegranate (Anar)', 'Rajma', 'Beetroot', 'Dates'] },
  magnesium: { value: 340, unit: 'mg', name: 'Magnesium', benefits: 'Regulates smooth muscle relaxation, biochemical enzyme prompts, and sound sleep.', symptoms: 'Anxiety, restless sleep, frequent calf muscles cramping, high tension.', sources: ['Almonds', 'Cashews', 'Pumpkin seeds', 'Spinach', 'Oats', 'Banana'] },
  zinc: { value: 12, unit: 'mg', name: 'Zinc', benefits: 'Founds white blood cells, triggers skin recovery, and maintains healthy taste buds.', symptoms: 'Prolonged cold, slow skin scratch healing, hair fall, sudden appetite loss.', sources: ['Chickpeas (Kabulichana)', 'Peanuts', 'Pumpkin seeds', 'Cashews', 'Paneer', 'Eggs'] },
  potassium: { value: 3500, unit: 'mg', name: 'Potassium', benefits: 'Maintains ideal cell hydration pressure, dynamic nerve pulses, and counters sodium.', symptoms: 'Muscle cramps, heart palpitations, general dehydration, weakness.', sources: ['Coconut Water', 'Bananas', 'Sweet Potatoes', 'Curd', 'Spinach', 'Beetroot'] },
  sodium: { value: 2000, unit: 'mg', name: 'Sodium', benefits: 'Regulates systemic fluid balances and signals muscular nerve synapses.', symptoms: 'Muscle cramps, severe headache, confusion, fainting episodes.', sources: ['Table Salt', 'Pickles (Achar)', 'Papad', 'Street side chaats', 'Salted namkeen'] },
  phosphorus: { value: 600, unit: 'mg', name: 'Phosphorus', benefits: 'Works hand-in-hand with calcium to structure skeletal bones and filter kidneys.', symptoms: 'Stiff skeletal joints, brittle tooth enamel, general body weakness.', sources: ['Double cream Milk', 'Paneer', 'Whole legumes', 'Oats', 'Mixed seeds'] }
};

// Raw template of Indian food details containing macro values and specific raw micro values
interface RawFoodItem {
  id: string;
  name: string;
  category: FoodItem['category'];
  region?: FoodItem['region'];
  servingUnit: string;
  servingSize: number; // in grams
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  // Specific micro values (just numbers of corresponding units)
  microAmounts: {
    vitaminA?: number; // mcg
    vitaminC?: number; // mg
    vitaminD?: number; // mcg
    vitaminE?: number; // mg
    vitaminK?: number; // mcg
    vitaminB1?: number; // mg
    vitaminB2?: number; // mg
    vitaminB3?: number; // mg
    vitaminB6?: number; // mg
    vitaminB9?: number; // mcg
    vitaminB12?: number; // mcg
    calcium?: number; // mg
    iron?: number; // mg
    magnesium?: number; // mg
    zinc?: number; // mg
    potassium?: number; // mg
    sodium?: number; // mg
    phosphorus?: number; // mg
  };
  description: string;
  popularInCuisine?: string;
}

// Master Raw Database
const RAW_INDIAN_FOODS_DB: RawFoodItem[] = [
  // --- Homemade Staples ---
  {
    id: 'roti_wheat',
    name: 'Phulka Roti (Whole Wheat)',
    category: 'Homemade Staple',
    region: 'National',
    servingUnit: 'piece',
    servingSize: 40,
    calories: 85,
    protein: 3.1,
    carbs: 18.2,
    fat: 0.4,
    fiber: 2.8,
    microAmounts: {
      vitaminB1: 0.15,
      vitaminB3: 1.8,
      vitaminB6: 0.12,
      vitaminB9: 14.5,
      calcium: 12.0,
      iron: 1.2,
      magnesium: 48.0,
      zinc: 0.9,
      potassium: 110.0,
      sodium: 1.5,
      phosphorus: 95.0
    },
    description: 'Fresh wheat flatbread made without oil/ghee. A daily Indian staple.',
    popularInCuisine: 'Home Daily Meals'
  },
  {
    id: 'dal_yellow_tadka',
    name: 'Yellow Dal Tadka (Arhar/Toor)',
    category: 'Homemade Staple',
    region: 'North',
    servingUnit: 'katori (bowl)',
    servingSize: 150,
    calories: 140,
    protein: 7.2,
    carbs: 19.8,
    fat: 3.5,
    fiber: 4.2,
    microAmounts: {
      vitaminA: 42.0,
      vitaminC: 1.5,
      vitaminE: 0.2,
      vitaminB1: 0.18,
      vitaminB2: 0.08,
      vitaminB3: 1.2,
      vitaminB9: 76.0,
      calcium: 28.0,
      iron: 2.1,
      magnesium: 54.0,
      zinc: 1.1,
      potassium: 360.0,
      sodium: 420.0,
      phosphorus: 120.0
    },
    description: 'Split yellow pigeon peas tempered with cumin, garlic, tomato, and turmeric.',
    popularInCuisine: 'Lunch / Dinner'
  },
  {
    id: 'rice_plain',
    name: 'Steamed Basmati Rice',
    category: 'Homemade Staple',
    region: 'National',
    servingUnit: 'katori (bowl)',
    servingSize: 150,
    calories: 195,
    protein: 3.8,
    carbs: 42.5,
    fat: 0.3,
    fiber: 0.9,
    microAmounts: {
      vitaminB1: 0.05,
      vitaminB3: 0.8,
      vitaminB6: 0.05,
      calcium: 6.0,
      iron: 0.3,
      magnesium: 18.0,
      zinc: 0.6,
      potassium: 42.0,
      sodium: 2.0,
      phosphorus: 55.0
    },
    description: 'Aromatically boiled cooked white long grain basmati rice, soft and fluffy.',
    popularInCuisine: 'Lunch Staples'
  },
  {
    id: 'palak_paneer',
    name: 'Palak Paneer',
    category: 'Homemade Staple',
    region: 'North',
    servingUnit: 'katori (bowl)',
    servingSize: 180,
    calories: 210,
    protein: 10.4,
    carbs: 6.8,
    fat: 15.6,
    fiber: 3.5,
    microAmounts: {
      vitaminA: 450.0,
      vitaminC: 18.5,
      vitaminE: 1.4,
      vitaminK: 240.0,
      vitaminB2: 0.28,
      vitaminB6: 0.18,
      vitaminB9: 82.5,
      vitaminB12: 0.45,
      calcium: 290.0,
      iron: 3.4,
      magnesium: 72.0,
      zinc: 1.5,
      potassium: 480.0,
      sodium: 380.0,
      phosphorus: 190.0
    },
    description: 'Diced soft cottage cheese cooked in a rich thick paste of spiced spinach gravy.',
    popularInCuisine: 'Punjabi Cooking'
  },
  {
    id: 'curd_dahi',
    name: 'Fresh Curd / Dahi (Whole Cow Milk)',
    category: 'Homemade Staple',
    region: 'National',
    servingUnit: 'katori (bowl)',
    servingSize: 150,
    calories: 90,
    protein: 5.2,
    carbs: 6.0,
    fat: 4.8,
    fiber: 0.0,
    microAmounts: {
      vitaminA: 78.0,
      vitaminD: 0.15,
      vitaminB2: 0.24,
      vitaminB6: 0.06,
      vitaminB9: 16.5,
      vitaminB12: 0.72,
      calcium: 180.0,
      iron: 0.1,
      magnesium: 19.5,
      zinc: 0.9,
      potassium: 220.0,
      sodium: 70.0,
      phosphorus: 140.0
    },
    description: 'Probiotic fresh homemade yogurt, cools digestion, great source of structural nutrients.',
    popularInCuisine: 'All-Day Staple'
  },
  {
    id: 'khichdi_dal_rice',
    name: 'Dal Khichdi (With Ghee)',
    category: 'Homemade Staple',
    region: 'National',
    servingUnit: 'plate',
    servingSize: 220,
    calories: 260,
    protein: 8.5,
    carbs: 45.2,
    fat: 5.4,
    fiber: 3.8,
    microAmounts: {
      vitaminA: 65.0,
      vitaminC: 2.8,
      vitaminB1: 0.14,
      vitaminB2: 0.07,
      vitaminB3: 1.1,
      vitaminB9: 42.0,
      calcium: 33.0,
      iron: 1.8,
      magnesium: 43.0,
      zinc: 0.9,
      potassium: 290.0,
      sodium: 460.0,
      phosphorus: 105.0
    },
    description: 'Wholesome comforting mixture of rice, yellow moong lentils, turmeric, and light ghee.',
    popularInCuisine: 'Comfort Food'
  },
  {
    id: 'aloo_gobi',
    name: 'Aloo Gobi Sabzi',
    category: 'Homemade Staple',
    region: 'North',
    servingUnit: 'katori (bowl)',
    servingSize: 150,
    calories: 115,
    protein: 2.6,
    carbs: 14.8,
    fat: 5.2,
    fiber: 3.1,
    microAmounts: {
      vitaminC: 38.0,
      vitaminE: 0.6,
      vitaminK: 32.0,
      vitaminB1: 0.10,
      vitaminB6: 0.18,
      vitaminB9: 34.0,
      calcium: 24.0,
      iron: 1.1,
      magnesium: 28.0,
      zinc: 0.5,
      potassium: 390.0,
      sodium: 310.0,
      phosphorus: 48.0
    },
    description: 'Everyday cauliflower florets and gold potatoes dry fried with turmeric and pantry spices.',
    popularInCuisine: 'Daily Lunch/Dinner'
  },
  {
    id: 'paneer_bhurji',
    name: 'Paneer Bhurji',
    category: 'Homemade Staple',
    region: 'North',
    servingUnit: 'katori (bowl)',
    servingSize: 150,
    calories: 220,
    protein: 12.8,
    carbs: 5.2,
    fat: 16.5,
    fiber: 1.4,
    microAmounts: {
      vitaminA: 110.0,
      vitaminC: 4.2,
      vitaminB2: 0.22,
      vitaminB12: 0.55,
      calcium: 210.0,
      iron: 0.8,
      magnesium: 24.0,
      zinc: 1.4,
      potassium: 190.0,
      sodium: 440.0,
      phosphorus: 170.0
    },
    description: 'Scrambled cottage cheese tossed with green chillies, fine onion, ginger, and tomatoes.',
    popularInCuisine: 'High Protein Breakfast'
  },

  // --- Regional Specialties ---
  {
    id: 'idli_sambar',
    name: 'Steamed Idli (2 pcs) with Sambar',
    category: 'Regional Specialty',
    region: 'South',
    servingUnit: 'portion',
    servingSize: 200,
    calories: 210,
    protein: 6.8,
    carbs: 42.0,
    fat: 1.8,
    fiber: 3.9,
    microAmounts: {
      vitaminC: 3.5,
      vitaminB1: 0.12,
      vitaminB2: 0.05,
      vitaminB3: 0.9,
      vitaminB9: 46.0,
      calcium: 38.0,
      iron: 1.6,
      magnesium: 44.0,
      zinc: 0.8,
      potassium: 310.0,
      sodium: 680.0,
      phosphorus: 95.0
    },
    description: 'Fermented steamed white urad-rice cakes paired with piping lens-vegetable soup (sambar).',
    popularInCuisine: 'South Indian Breakfast'
  },
  {
    id: 'masala_dosa_coconut',
    name: 'Masala Dosa with Coconut Chutney',
    category: 'Regional Specialty',
    region: 'South',
    servingUnit: 'plate',
    servingSize: 180,
    calories: 320,
    protein: 5.4,
    carbs: 51.5,
    fat: 10.8,
    fiber: 4.1,
    microAmounts: {
      vitaminA: 25.0,
      vitaminC: 5.5,
      vitaminE: 0.8,
      vitaminB1: 0.10,
      vitaminB2: 0.06,
      vitaminB9: 28.0,
      calcium: 45.0,
      iron: 1.9,
      magnesium: 38.0,
      zinc: 0.7,
      potassium: 290.0,
      sodium: 710.0,
      phosphorus: 88.0
    },
    description: 'Crisp crispy fermented golden rice-crepe rolled with light spiced potato mash.',
    popularInCuisine: 'Tiffin Timings'
  },
  {
    id: 'poha_indori',
    name: 'Indori Poha (Flattened Rice)',
    category: 'Regional Specialty',
    region: 'West',
    servingUnit: 'plate',
    servingSize: 150,
    calories: 180,
    protein: 3.4,
    carbs: 34.0,
    fat: 3.2,
    fiber: 2.1,
    microAmounts: {
      vitaminC: 8.5,
      vitaminB1: 0.08,
      vitaminB3: 0.6,
      vitaminB9: 18.0,
      calcium: 18.0,
      iron: 2.8,
      magnesium: 25.0,
      zinc: 0.5,
      potassium: 140.0,
      sodium: 290.0,
      phosphorus: 60.0
    },
    description: 'Light lemon-yellow steamed flattened rice with roasted mustard seeds, peanut crunch, and sev.',
    popularInCuisine: 'Breakfast'
  },
  {
    id: 'dhokla_gujarati',
    name: 'Khaman Dhokla (Gujarati)',
    category: 'Regional Specialty',
    region: 'West',
    servingUnit: 'portion (3 pcs)',
    servingSize: 120,
    calories: 160,
    protein: 5.8,
    carbs: 24.5,
    fat: 4.5,
    fiber: 2.4,
    microAmounts: {
      vitaminC: 2.1,
      vitaminB1: 0.11,
      vitaminB9: 31.0,
      calcium: 26.0,
      iron: 1.4,
      magnesium: 32.0,
      zinc: 0.7,
      potassium: 180.0,
      sodium: 480.0,
      phosphorus: 72.0
    },
    description: 'Savory fluffy steamed cakes of chickpea graham flour (besan) with a mustard curry leaf splash.',
    popularInCuisine: 'Farsan Snack'
  },
  {
    id: 'litti_chokha_bihar',
    name: 'Litti Chokha (Bihari Style)',
    category: 'Regional Specialty',
    region: 'East',
    servingUnit: 'plate (2 littis)',
    servingSize: 220,
    calories: 340,
    protein: 9.8,
    carbs: 58.0,
    fat: 7.5,
    fiber: 6.8,
    microAmounts: {
      vitaminA: 40.0,
      vitaminC: 6.8,
      vitaminB1: 0.22,
      vitaminB3: 2.6,
      vitaminB9: 45.0,
      calcium: 52.0,
      iron: 3.1,
      magnesium: 78.0,
      zinc: 1.4,
      potassium: 420.0,
      sodium: 520.0,
      phosphorus: 145.0
    },
    description: 'Roasted whole wheat balls stuffed with spiced roasted black gram (sattu) served with mashed aubergine-potatoes.',
    popularInCuisine: 'Traditional'
  },
  {
    id: 'bengali_fish_curry',
    name: 'Bengali Rui Fish Curry (Rohan)',
    category: 'Regional Specialty',
    region: 'East',
    servingUnit: 'plate (with gravy)',
    servingSize: 200,
    calories: 240,
    protein: 18.5,
    carbs: 4.8,
    fat: 16.2,
    fiber: 1.2,
    microAmounts: {
      vitaminA: 85.0,
      vitaminC: 1.8,
      vitaminD: 2.1,
      vitaminE: 1.8,
      vitaminB2: 0.12,
      vitaminB3: 3.5,
      vitaminB6: 0.24,
      vitaminB12: 1.8,
      calcium: 68.0,
      iron: 1.4,
      magnesium: 32.0,
      zinc: 1.1,
      potassium: 340.0,
      sodium: 490.0,
      phosphorus: 210.0
    },
    description: 'Carp fish chunks simmered in a golden fiery pungent mustard grain paste and oil broth.',
    popularInCuisine: 'East Indian Lunch'
  },

  // --- Restaurant Populars ---
  {
    id: 'paneer_butter_masala',
    name: 'Paneer Butter Masala',
    category: 'Restaurant Meal',
    region: 'North',
    servingUnit: 'katori (bowl)',
    servingSize: 180,
    calories: 310,
    protein: 9.8,
    carbs: 11.2,
    fat: 25.4,
    fiber: 1.8,
    microAmounts: {
      vitaminA: 180.0,
      vitaminC: 5.2,
      vitaminD: 0.2,
      vitaminE: 1.1,
      vitaminB2: 0.19,
      vitaminB12: 0.42,
      calcium: 220.0,
      iron: 0.7,
      magnesium: 21.0,
      zinc: 1.2,
      potassium: 240.0,
      sodium: 580.0,
      phosphorus: 160.0
    },
    description: 'Rich restaurant style cottage cheese cubes swim in buttery spicy tomato-cashew creamy reduction.',
    popularInCuisine: 'Feast Dining'
  },
  {
    id: 'butter_chicken',
    name: 'Classic Butter Chicken (Murgh Makhani)',
    category: 'Restaurant Meal',
    region: 'North',
    servingUnit: 'portion (bowl)',
    servingSize: 180,
    calories: 340,
    protein: 21.2,
    carbs: 8.5,
    fat: 24.8,
    fiber: 1.1,
    microAmounts: {
      vitaminA: 140.0,
      vitaminC: 4.8,
      vitaminD: 0.4,
      vitaminB3: 4.8,
      vitaminB6: 0.28,
      vitaminB12: 1.1,
      calcium: 95.0,
      iron: 1.6,
      magnesium: 28.0,
      zinc: 1.8,
      potassium: 290.0,
      sodium: 610.0,
      phosphorus: 185.0
    },
    description: 'Tandoor roasted dark chicken bits prepared in a heavily buttered tomato reduction infused with dry fenugreek leaves.',
    popularInCuisine: 'Restaurant Menu'
  },
  {
    id: 'garlic_naan',
    name: 'Butter Garlic Naan',
    category: 'Restaurant Meal',
    region: 'National',
    servingUnit: 'piece',
    servingSize: 90,
    calories: 275,
    protein: 6.8,
    carbs: 46.2,
    fat: 7.2,
    fiber: 1.5,
    microAmounts: {
      vitaminB1: 0.11,
      vitaminB3: 1.5,
      calcium: 32.0,
      iron: 1.1,
      magnesium: 22.0,
      potassium: 95.0,
      sodium: 490.0,
      phosphorus: 68.0
    },
    description: 'Leavened flatbread baked on tandoor walls, brushed with heavy butter and chopped dynamic garlic.',
    popularInCuisine: 'Tandoori Dining'
  },
  {
    id: 'veg_dum_biryani',
    name: 'Hyderabadi Veg Dum Biryani',
    category: 'Restaurant Meal',
    region: 'South',
    servingUnit: 'plate',
    servingSize: 250,
    calories: 380,
    protein: 8.2,
    carbs: 62.0,
    fat: 10.5,
    fiber: 4.8,
    microAmounts: {
      vitaminA: 60.0,
      vitaminC: 11.5,
      vitaminB1: 0.12,
      vitaminB9: 34.0,
      calcium: 62.0,
      iron: 2.1,
      magnesium: 42.0,
      zinc: 1.1,
      potassium: 280.0,
      sodium: 720.0,
      phosphorus: 110.0
    },
    description: 'Premium basmati rice baked in sealed earthen pot (dum) layered with mint, saffron, and masala veggies.',
    popularInCuisine: 'Nizami Cuisine'
  },
  {
    id: 'chicken_dum_biryani',
    name: 'Hyderabadi Chicken Biryani',
    category: 'Restaurant Meal',
    region: 'South',
    servingUnit: 'plate',
    servingSize: 280,
    calories: 460,
    protein: 26.5,
    carbs: 58.0,
    fat: 13.8,
    fiber: 2.5,
    microAmounts: {
      vitaminA: 40.0,
      vitaminC: 4.5,
      vitaminD: 0.3,
      vitaminB3: 6.2,
      vitaminB6: 0.32,
      vitaminB12: 0.8,
      calcium: 54.0,
      iron: 2.8,
      magnesium: 38.0,
      zinc: 2.2,
      potassium: 390.0,
      sodium: 840.0,
      phosphorus: 230.0
    },
    description: 'Legendary fragrant rice slow dum-baked with marinated spicy chicken leg parts in saffron curd.',
    popularInCuisine: 'Celebration Feast'
  },

  // --- Street Foods ---
  {
    id: 'chaat_samosa',
    name: 'Samosa (1 piece - Large)',
    category: 'Street Food',
    region: 'National',
    servingUnit: 'piece',
    servingSize: 80,
    calories: 220,
    protein: 3.5,
    carbs: 26.5,
    fat: 11.2,
    fiber: 1.8,
    microAmounts: {
      vitaminC: 2.4,
      vitaminE: 0.9,
      vitaminB1: 0.08,
      calcium: 15.0,
      iron: 0.9,
      magnesium: 18.0,
      potassium: 120.0,
      sodium: 380.0,
      phosphorus: 42.0
    },
    description: 'Crisp deep-fried pastry pocket packed with heavily boiled spiced potatoes and green peas.',
    popularInCuisine: 'Evening Chai Snack'
  },
  {
    id: 'pani_puri',
    name: 'Pani Puri / Golgappa (6 pieces)',
    category: 'Street Food',
    region: 'National',
    servingUnit: 'plate',
    servingSize: 120,
    calories: 140,
    protein: 2.4,
    carbs: 24.2,
    fat: 3.5,
    fiber: 1.9,
    microAmounts: {
      vitaminC: 3.8,
      vitaminB9: 14.0,
      calcium: 18.0,
      iron: 1.1,
      potassium: 160.0,
      sodium: 640.0
    },
    description: 'Crunchy hollow flour spheres filled with potato, chickpea mash, tangy tamarind, and spicy mint water.',
    popularInCuisine: 'Evening Chat'
  },
  {
    id: 'vada_pav',
    name: 'Mumbai Vada Pav',
    category: 'Street Food',
    region: 'West',
    servingUnit: 'piece',
    servingSize: 130,
    calories: 290,
    protein: 5.6,
    carbs: 44.5,
    fat: 9.8,
    fiber: 3.2,
    microAmounts: {
      vitaminA: 20.0,
      vitaminC: 6.2,
      vitaminB1: 0.14,
      vitaminB3: 1.5,
      calcium: 36.0,
      iron: 1.8,
      magnesium: 32.0,
      zinc: 0.8,
      potassium: 220.0,
      sodium: 590.0,
      phosphorus: 75.0
    },
    description: 'Deep-fried golden potato dumpling nestled within buttered bread pav, seasoned with dry garlic salt.',
    popularInCuisine: 'Mumbai Street'
  },
  {
    id: 'pav_bhaji_mumbai',
    name: 'Special Pav Bhaji',
    category: 'Street Food',
    region: 'West',
    servingUnit: 'plate',
    servingSize: 220,
    calories: 380,
    protein: 7.2,
    carbs: 48.0,
    fat: 17.5,
    fiber: 4.8,
    microAmounts: {
      vitaminA: 340.0,
      vitaminC: 14.5,
      vitaminE: 1.2,
      vitaminB1: 0.16,
      vitaminB6: 0.22,
      vitaminB9: 38.0,
      calcium: 58.0,
      iron: 2.4,
      magnesium: 39.0,
      zinc: 1.1,
      potassium: 360.0,
      sodium: 890.0,
      phosphorus: 115.0
    },
    description: 'Thick spicy mixed vegetable mash simmered on flat skillet with endless heavy butter, accompanied by 2 soft pav buns.',
    popularInCuisine: 'Street Side'
  },
  {
    id: 'chole_bhature',
    name: 'Delhi Chole Bhature',
    category: 'Street Food',
    region: 'North',
    servingUnit: 'plate (2 bhature)',
    servingSize: 250,
    calories: 580,
    protein: 12.4,
    carbs: 72.0,
    fat: 26.5,
    fiber: 6.2,
    microAmounts: {
      vitaminC: 4.8,
      vitaminB1: 0.22,
      vitaminB9: 58.0,
      calcium: 78.0,
      iron: 3.9,
      magnesium: 62.0,
      zinc: 1.9,
      potassium: 410.0,
      sodium: 980.0,
      phosphorus: 165.0
    },
    description: 'Tangy spicy soft spiced chickpeas (chole) with fluffy deep-fried leavened puffed soft breads (bhature).',
    popularInCuisine: 'Punjabi Street'
  },

  // --- Healthy/Beverages ---
  {
    id: 'tender_coconut',
    name: 'Fresh Tender Coconut Water',
    category: 'Beverage',
    region: 'National',
    servingUnit: 'glass',
    servingSize: 250,
    calories: 45,
    protein: 0.7,
    carbs: 8.8,
    fat: 0.1,
    fiber: 1.1,
    microAmounts: {
      vitaminC: 6.0,
      calcium: 24.0,
      iron: 0.3,
      magnesium: 25.0,
      zinc: 0.1,
      potassium: 600.0,
      sodium: 105.0,
      phosphorus: 20.0
    },
    description: 'Natural soothing isotonic fluid, packed with immediate organic electrolytes, incredibly refreshing.',
    popularInCuisine: 'Summer Essential'
  },
  {
    id: 'sweet_lassi',
    name: 'Sweet Lassi (Chilled)',
    category: 'Beverage',
    region: 'North',
    servingUnit: 'glass',
    servingSize: 250,
    calories: 180,
    protein: 5.5,
    carbs: 26.0,
    fat: 5.8,
    fiber: 0.0,
    microAmounts: {
      vitaminA: 95.0,
      vitaminB2: 0.29,
      vitaminB12: 0.85,
      calcium: 210.0,
      iron: 0.1,
      potassium: 260.0,
      sodium: 110.0,
      phosphorus: 160.0
    },
    description: 'Creamy thick sweet churned yogurt drink highlighted with cardamom and rose water.',
    popularInCuisine: 'Lunch Refresh'
  },
  {
    id: 'masala_chai',
    name: 'Stall Masala Chai (With milk & sugar)',
    category: 'Beverage',
    region: 'National',
    servingUnit: 'cup',
    servingSize: 150,
    calories: 75,
    protein: 1.8,
    carbs: 11.5,
    fat: 2.4,
    fiber: 0.0,
    microAmounts: {
      vitaminC: 0.5,
      calcium: 68.0,
      potassium: 75.0,
      sodium: 30.0,
      phosphorus: 48.0
    },
    description: 'Indian style robust black tea leaves simmered with cow milk, ginger root, cardamom, and sugar cubes.',
    popularInCuisine: 'Morning/Evening tea'
  }
];

/**
 * Dynamically enrich a raw food database row to a complete FoodItem object
 * by mapping standard symptoms, benefits, and Indian sources based on correct micronutrient names.
 */
export function enrichFoodItem(raw: RawFoodItem): FoodItem {
  const enrichedMicros: Partial<Micronutrients> = {};

  const keys = Object.keys(STANDARD_RDA) as Array<keyof typeof STANDARD_RDA>;
  
  keys.forEach((key) => {
    const meta = STANDARD_RDA[key];
    const rawVal = raw.microAmounts[key] || 0;
    
    enrichedMicros[key] = {
      amount: rawVal,
      unit: meta.unit,
      rda: meta.value,
      benefits: meta.benefits,
      symptoms: meta.symptoms,
      indianSources: meta.sources
    };
  });

  return {
    id: raw.id,
    name: raw.name,
    category: raw.category,
    region: raw.region,
    servingUnit: raw.servingUnit,
    servingSize: raw.servingSize,
    calories: raw.calories,
    protein: raw.protein,
    carbs: raw.carbs,
    fat: raw.fat,
    fiber: raw.fiber,
    micronutrients: enrichedMicros as Micronutrients,
    description: raw.description,
    popularInCuisine: raw.popularInCuisine
  };
}

// Complete exported master database
export const INDIAN_FOOD_DATABASE: FoodItem[] = RAW_INDIAN_FOODS_DB.map(enrichFoodItem);

/**
 * Helper to calculate and scale food nutrients based on selected servings
 */
export function calculatePortionedNutrients(food: FoodItem, servings: number): {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  micronutrients: Micronutrients;
} {
  const scaledMicros = {} as Micronutrients;
  
  const keys = Object.keys(food.micronutrients) as Array<keyof Micronutrients>;
  keys.forEach(k => {
    const original = food.micronutrients[k];
    scaledMicros[k] = {
      ...original,
      amount: Number((original.amount * servings).toFixed(3))
    };
  });

  return {
    calories: Math.round(food.calories * servings),
    protein: Number((food.protein * servings).toFixed(1)),
    carbs: Number((food.carbs * servings).toFixed(1)),
    fat: Number((food.fat * servings).toFixed(1)),
    fiber: Number(((food.fiber || 0) * servings).toFixed(1)),
    micronutrients: scaledMicros
  };
}

/**
 * Empty/Blank Micronutrients list for creating temporary meals or custom input
 */
export function createEmptyMicronutrients(): Micronutrients {
  const empty = {} as Micronutrients;
  const keys = Object.keys(STANDARD_RDA) as Array<keyof typeof STANDARD_RDA>;
  
  keys.forEach(k => {
    const meta = STANDARD_RDA[k];
    empty[k] = {
      amount: 0,
      unit: meta.unit,
      rda: meta.value,
      benefits: meta.benefits,
      symptoms: meta.symptoms,
      indianSources: meta.sources
    };
  });
  
  return empty;
}
