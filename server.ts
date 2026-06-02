/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Lazy initialization function for Google Gen AI to prevent startup failures if API key is missing
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      throw new Error('GEMINI_API_KEY environment variable is not configured. Please supply a valid key under the Secrets panel in AI Studio Settings.');
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

const app = express();
const PORT = 3000;

// Increase payload limit for base64 camera image transfer
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// API: AI-powered food recognition & portion analysis
app.post('/api/analyze-food', async (req, res) => {
  try {
    const { imageBase64, mimeType } = req.body;
    if (!imageBase64) {
      res.status(400).json({ error: 'imageBase64 parameter is required.' });
      return;
    }

    // Initialize client and check key
    const ai = getGeminiClient();

    const imagePart = {
      inlineData: {
        data: imageBase64,
        mimeType: mimeType || 'image/jpeg',
      },
    };

    const promptPart = {
      text: `Analyze this photo of an Indian meals, street food, drink, or snack. 
Identify the dish as accurately as possible. Estimate the standard portion size displayed (e.g. "1 plate", "2 rotis", "1 katori", "1 glass") and its weight in grams.
Calculate the total calories, protein (g), carbohydrates (g), fat (g), and dietary fiber (g).
Provide a confidence score (from 0 to 1).
Provide an easy educational explanation of ingredients and how it normally affects health.
Provide a suitability message advising how this fits into daily health diets.
Estimate the raw values of the following micronutrients contained in the food (not percentages, but absolute amounts in their standard units):
- vitaminA (mcg)
- vitaminC (mg)
- vitaminD (mcg)
- vitaminE (mg)
- vitaminK (mcg)
- vitaminB1 (mg)
- vitaminB2 (mg)
- vitaminB3 (mg)
- vitaminB6 (mg)
- vitaminB9 (mcg)
- vitaminB12 (mcg)
- calcium (mg)
- iron (mg)
- magnesium (mg)
- zinc (mg)
- potassium (mg)
- sodium (mg)
- phosphorus (mg)

Ensure all values are realistic for the portion. Note: If the photo is not of food, politely set confidence to 0, state that no food was detected, and fill in other fields with 0.`
    };

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: { parts: [imagePart, promptPart] },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            foodName: { type: Type.STRING, description: 'The identified Indian food name, e.g. "Pani Puri" or "Paneer Tikka"' },
            portionEstimate: { type: Type.STRING, description: 'Portion description, e.g. "6 pieces", "1 plate with gravy"' },
            estimatedWeightGrams: { type: Type.INTEGER, description: 'Estimated weight in grams' },
            calories: { type: Type.INTEGER, description: 'Estimated kilocalories' },
            protein: { type: Type.NUMBER, description: 'Protein in grams' },
            carbs: { type: Type.NUMBER, description: 'Carbohydrates in grams' },
            fat: { type: Type.NUMBER, description: 'Fat in grams' },
            fiber: { type: Type.NUMBER, description: 'Fiber in grams' },
            confidence: { type: Type.NUMBER, description: 'Confidence between 0.0 and 1.0 based on visibility' },
            explanation: { type: Type.STRING, description: 'What this dish is made of, regional style, and general nutritional rating' },
            healthSuitabilityMessage: { type: Type.STRING, description: 'Suitability guidance (e.g. good for protein, high sodium warning)' },
            micronutrientsBreakdown: {
              type: Type.OBJECT,
              description: 'Numerical estimates of micronutrient absolute amounts for this portion size.',
              properties: {
                vitaminA: { type: Type.NUMBER, description: 'Vitamin A in mcg' },
                vitaminC: { type: Type.NUMBER, description: 'Vitamin C in mg' },
                vitaminD: { type: Type.NUMBER, description: 'Vitamin D in mcg' },
                vitaminE: { type: Type.NUMBER, description: 'Vitamin E in mg' },
                vitaminK: { type: Type.NUMBER, description: 'Vitamin K in mcg' },
                vitaminB1: { type: Type.NUMBER, description: 'Vitamin B1 in mg' },
                vitaminB2: { type: Type.NUMBER, description: 'Vitamin B2 in mg' },
                vitaminB3: { type: Type.NUMBER, description: 'Vitamin B3 in mg' },
                vitaminB6: { type: Type.NUMBER, description: 'Vitamin B6 in mg' },
                vitaminB9: { type: Type.NUMBER, description: 'Vitamin B9 in mcg' },
                vitaminB12: { type: Type.NUMBER, description: 'Vitamin B12 in mcg' },
                calcium: { type: Type.NUMBER, description: 'Calcium in mg' },
                iron: { type: Type.NUMBER, description: 'Iron in mg' },
                magnesium: { type: Type.NUMBER, description: 'Magnesium in mg' },
                zinc: { type: Type.NUMBER, description: 'Zinc in mg' },
                potassium: { type: Type.NUMBER, description: 'Potassium in mg' },
                sodium: { type: Type.NUMBER, description: 'Sodium in mg' },
                phosphorus: { type: Type.NUMBER, description: 'Phosphorus in mg' },
              },
              required: [
                'vitaminA', 'vitaminC', 'vitaminD', 'vitaminE', 'vitaminK', 
                'vitaminB1', 'vitaminB2', 'vitaminB3', 'vitaminB6', 'vitaminB9', 'vitaminB12',
                'calcium', 'iron', 'magnesium', 'zinc', 'potassium', 'sodium', 'phosphorus'
              ]
            }
          },
          required: [
            'foodName', 'portionEstimate', 'estimatedWeightGrams', 'calories', 
            'protein', 'carbs', 'fat', 'fiber', 'confidence', 'explanation', 
            'healthSuitabilityMessage', 'micronutrientsBreakdown'
          ]
        }
      }
    });

    const textResult = response.text;
    res.json(JSON.parse(textResult));
  } catch (error: any) {
    console.error('Error analyzing food image:', error);
    res.status(500).json({ error: error.message || 'Failed to analyze food photo.' });
  }
});

// API: AI-powered personalized Indian meal recommendations
app.post('/api/recommendations', async (req, res) => {
  try {
    const { healthGoal, rdaCategory, leftoverCalories, deficientNutrients, isVegetarian } = req.body;
    
    const ai = getGeminiClient();

    const promptString = `I want customized wellness recommendations for an Indian user.
User Context:
- Health Goal: ${healthGoal || 'Balance'}
- Life Stage/Category: ${rdaCategory || 'Adult'}
- Remaining Calorie Budget: ${leftoverCalories || 1500} kcal
- Nutrients to focus on resolving deficiencies in: ${deficientNutrients && deficientNutrients.length > 0 ? deficientNutrients.join(', ') : 'Maintain general high-quality balance'}
- Diet Choice: ${isVegetarian ? 'Strict Standard Vegetarian/Plant Base (No Meat, No Eggs, Dairy OK)' : 'Any Indian Diet'}

Recommend an advice snippet and exactly four curated traditional or modern Indian dishes (1 Breakfast, 1 Lunch, 1 Dinner, 1 Snack) that help address the deficiencies and goals.

For each dish, estimate realistic portion calories, protein (g), carbs (g), fat (g).
List the key vitamins or minerals it is rich in, why it fits the goal, and a quick healthy recipe/source modification tip.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: promptString,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallCoachAdvice: { type: Type.STRING, description: 'A highly encouraging, clear 2-3 sentence advisory tip addressing deficiencies and diet.' },
            meals: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  mealType: { type: Type.STRING, description: 'Breakfast, Lunch, Dinner, or Snack' },
                  dishName: { type: Type.STRING, description: 'Name of the Indian dish (e.g., "Ragi Malt with banana" or "Palak Khichdi")' },
                  calories: { type: Type.INTEGER, description: 'Calories in kcal' },
                  proteinGrams: { type: Type.NUMBER, description: 'Protein content in g' },
                  carbsGrams: { type: Type.NUMBER, description: 'Carbohydrates content in g' },
                  fatGrams: { type: Type.NUMBER, description: 'Fat content in g' },
                  richIn: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'Vitamins or minerals it covers heavily, e.g. ["Iron", "Vitamin B12", "Calcium"]' },
                  benefitsExplanation: { type: Type.STRING, description: 'Why this is tailored to their specific parameters and vitamins.' },
                  recipeQuickTip: { type: Type.STRING, description: 'A quick preparation adjustment, ingredient substitution, or eating tip (e.g., "Add lime juice to spinach for enhanced iron uptake").' }
                },
                required: ['mealType', 'dishName', 'calories', 'proteinGrams', 'carbsGrams', 'fatGrams', 'richIn', 'benefitsExplanation', 'recipeQuickTip']
              }
            }
          },
          required: ['overallCoachAdvice', 'meals']
        }
      }
    });

    res.json(JSON.parse(response.text));
  } catch (error: any) {
    console.error('Error generating recommendations:', error);
    res.status(500).json({ error: error.message || 'Failed to compile AI recommendations.' });
  }
});

// Serve frontend assets
async function initServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server executing successfully on http://0.0.0.0:${PORT}`);
  });
}

initServer().catch((err) => {
  console.error('Vite/Express initialization failed:', err);
});
