/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { FoodItem, LoggedMealItem, AIAnalysisResult, Micronutrients } from '../types';
import { INDIAN_FOOD_DATABASE, calculatePortionedNutrients, createEmptyMicronutrients } from '../data/indianFoods';
import { 
  Search, Utensils, Camera, Upload, Plus, Trash2, Sparkles, Loader2, 
  X, ChevronRight, CheckCircle2, ChevronDown, RefreshCw, AlertTriangle
} from 'lucide-react';

interface MealTrackerProps {
  loggedMeals: LoggedMealItem[];
  onAddMealLog: (meal: LoggedMealItem) => void;
  onRemoveMealLog: (id: string) => void;
}

export default function MealTracker({ loggedMeals, onAddMealLog, onRemoveMealLog }: MealTrackerProps) {
  // Database States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedRegion, setSelectedRegion] = useState<string>('All');
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  const [servings, setServings] = useState<number>(1);
  const [activeMealType, setActiveMealType] = useState<LoggedMealItem['mealType']>('Breakfast');

  // AI Scanner States
  const [isAiScanningMode, setIsAiScanningMode] = useState(false);
  const [isWebcamActive, setIsWebcamActive] = useState(false);
  const [aiAnalyzing, setAiAnalyzing] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<AIAnalysisResult | null>(null);
  const [selectedAiMealType, setSelectedAiMealType] = useState<LoggedMealItem['mealType']>('Lunch');
  const [aiServings, setAiServings] = useState<number>(1);

  // References for Media and upload
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // Filter Categories
  const categories = ['All', 'Homemade Staple', 'Regional Specialty', 'Restaurant Meal', 'Street Food', 'Beverage'];
  const regions = ['All', 'North', 'South', 'East', 'West', 'National'];

  // DB Filter logic
  const filteredFoods = INDIAN_FOOD_DATABASE.filter(food => {
    const matchesQuery = food.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         (food.description && food.description.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedCategory === 'All' || food.category === selectedCategory;
    const matchesRegion = selectedRegion === 'All' || food.region === selectedRegion;
    return matchesQuery && matchesCategory && matchesRegion;
  });

  // Handle standard item log
  const handleLogStandardFood = () => {
    if (!selectedFood) return;
    const computed = calculatePortionedNutrients(selectedFood, servings);
    
    const newLogItem: LoggedMealItem = {
      id: Math.random().toString(36).substring(7),
      foodId: selectedFood.id,
      name: selectedFood.name,
      category: selectedFood.category,
      servings: servings,
      calories: computed.calories,
      protein: computed.protein,
      carbs: computed.carbs,
      fat: computed.fat,
      fiber: computed.fiber,
      micronutrients: computed.micronutrients,
      loggedAt: new Date().toISOString(),
      mealType: activeMealType
    };

    onAddMealLog(newLogItem);
    setSelectedFood(null);
    setServings(1);
    
    // Smooth reset
    const anchor = document.getElementById('diary-panel');
    if (anchor) anchor.scrollIntoView({ behavior: 'smooth' });
  };

  // Turn webcam on
  const handleStartWebcam = async () => {
    setIsWebcamActive(true);
    setAiError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment', width: 640, height: 480 } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err: any) {
      console.error('Webcam initialization failed:', err);
      setAiError('Unable to open built-in camera. Please upload an image file from your photo library instead.');
      setIsWebcamActive(false);
    }
  };

  // Turn webcam off
  const handleStopWebcam = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsWebcamActive(false);
  };

  // Capture Base64 frame from camera video
  const handleCaptureSnapshot = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg');
      setImagePreview(dataUrl);
      handleStopWebcam();
      // Send for analysis immediately
      triggerAiInterpretation(dataUrl.split(',')[1], 'image/jpeg');
    }
  };

  // File system upload triggers Base64 convertor
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const resultStr = reader.result as string;
      setImagePreview(resultStr);
      // Analyze
      triggerAiInterpretation(resultStr.split(',')[1], file.type);
    };
    reader.readAsDataURL(file);
  };

  // Send Base64 payload to Express Backend
  const triggerAiInterpretation = async (base64Payload: string, type: string) => {
    setAiAnalyzing(true);
    setAiError(null);
    setAiResult(null);

    try {
      const response = await fetch('/api/analyze-food', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: base64Payload, mimeType: type })
      });

      if (!response.ok) {
        const errObj = await response.json();
        throw new Error(errObj.error || 'Server interpretation crashed. Verify GEMINI_API_KEY settings.');
      }

      const analyzedData: AIAnalysisResult = await response.json();
      
      if (analyzedData.confidence === 0) {
        throw new Error('No Indian food recognized in the photo. Please verify lighting and try again.');
      }

      setAiResult(analyzedData);
    } catch (err: any) {
      console.error(err);
      setAiError(err.message || 'Server-side API keys are currently unconfigured or rejected.');
    } finally {
      setAiAnalyzing(false);
    }
  };

  // Map AI analytical results to client format and commit to diary state
  const handleCommitAiMeal = () => {
    if (!aiResult) return;

    // Fill the detailed micronutrient structures based on parsed numeric values
    const emptyMicros = createEmptyMicronutrients();
    const keys = Object.keys(emptyMicros) as Array<keyof Micronutrients>;
    
    // Scale standard RDA base values
    keys.forEach(k => {
      if (aiResult.micronutrientsBreakdown && aiResult.micronutrientsBreakdown[k]) {
        emptyMicros[k].amount = Number((aiResult.micronutrientsBreakdown[k].amount * aiServings).toFixed(2));
      } else {
        emptyMicros[k].amount = 0;
      }
    });

    const loggedAiItem: LoggedMealItem = {
      id: Math.random().toString(36).substring(7),
      foodId: 'ai_recognized_dish',
      name: `${aiResult.foodName} (AI Scan)`,
      category: 'AI Decoded Item',
      servings: aiServings,
      calories: Math.round(aiResult.calories * aiServings),
      protein: Number((aiResult.protein * aiServings).toFixed(1)),
      carbs: Number((aiResult.carbs * aiServings).toFixed(1)),
      fat: Number((aiResult.fat * aiServings).toFixed(1)),
      fiber: Number((aiResult.fiber * aiServings).toFixed(1)),
      micronutrients: emptyMicros,
      loggedAt: new Date().toISOString(),
      mealType: selectedAiMealType
    };

    onAddMealLog(loggedAiItem);
    
    // Reset scanner states
    setIsAiScanningMode(false);
    setAiResult(null);
    setImagePreview(null);
  };

  return (
    <div className="space-y-6 animate-fade-in" id="meal-tracker-wrapper">
      {/* Search Header and AI Trigger */}
      <div className="bg-[#0b0b0b]/90 border border-white/8 rounded-3xl p-6 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex-1">
          <h2 className="text-xl font-bold text-slate-100">Meal Logging Hub</h2>
          <p className="text-xs text-slate-400">Log regional standard dishes or snapshot foods to initiate smart AI macros recognition.</p>
        </div>

        <button
          id="toggle-ai-recognition"
          onClick={() => {
            setIsAiScanningMode(!isAiScanningMode);
            setAiResult(null);
            setAiError(null);
            setImagePreview(null);
            handleStopWebcam();
          }}
          className={`flex items-center justify-center space-x-2 font-bold text-xs py-3.5 px-6 rounded-2xl transition-all cursor-pointer shadow-md ${
            isAiScanningMode 
              ? 'bg-rose-950/40 text-rose-300 border border-rose-500/25 hover:bg-rose-900/30' 
              : 'bg-gradient-to-r from-emerald-500 to-emerald-400 text-neutral-950 hover:shadow-lg hover:shadow-emerald-500/10'
          }`}
        >
          <Sparkles className="h-4.5 w-4.5" />
          <span>{isAiScanningMode ? 'Close AI Plate Camera' : 'Scan Plate With AI Recognition'}</span>
        </button>
      </div>

      {/* ==================== SCREEN MODE (AI VISION SHIELD) ==================== */}
      {isAiScanningMode && (
        <div className="bg-[#0c0c0c]/90 border border-white/8 rounded-3xl p-6 shadow-xl space-y-6 animate-fade-in" id="ai-scanner-panel">
          <div className="border border-emerald-500/25 bg-emerald-500/5 rounded-2xl p-4 flex items-start space-x-3 text-emerald-300">
            <Sparkles className="h-5 w-5 text-emerald-400 mt-0.5 flex-shrink-0 animate-pulse" />
            <div>
              <h4 className="font-bold text-xs">How AI Plate Recognition Works:</h4>
              <p className="text-[11.5px] text-slate-300 mt-1 leading-relaxed">
                Take a photo or upload a pic representing your plate. The model identifies ingredients (oil loads, paneer cuts, staple rotis), estimates portions in units, calculates total kilocalories, and predicts B-complex vitamins, iron, and calcium contents.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left side: Input capture */}
            <div className="space-y-4 flex flex-col items-center">
              <span className="text-xs font-bold text-slate-400 self-start">Input Capture Method</span>
              
              <div className="w-full h-72 border-2 border-dashed border-white/10 bg-zinc-950/40 rounded-3xl overflow-hidden flex flex-col items-center justify-center relative shadow-inner">
                {isWebcamActive ? (
                  <video 
                    ref={videoRef} 
                    className="w-full h-full object-cover" 
                    playsInline 
                    muted 
                  />
                ) : imagePreview ? (
                  <img 
                    src={imagePreview} 
                    alt="Food snap preview" 
                    className="w-full h-full object-cover" 
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="text-center p-6 space-y-4">
                    <Camera className="h-12 w-12 text-slate-650 mx-auto" />
                    <p className="text-xs text-slate-400 font-bold">Webcam Capture or Image Drag & Drop</p>
                    <p className="text-[10px] text-slate-500 font-mono">Supported formats: JPEG, PNG, WEBP</p>
                  </div>
                )}

                {/* Processing overlay animations */}
                {aiAnalyzing && (
                  <div className="absolute inset-0 bg-[#050505]/95 backdrop-blur-md flex flex-col items-center justify-center text-white p-6 space-y-4">
                    <Loader2 className="h-10 w-10 text-emerald-400 animate-spin" />
                    <div className="text-center space-y-1">
                      <p className="text-sm font-bold tracking-wider animate-pulse text-emerald-400">Indian Culinary AI Active...</p>
                      <p className="text-[10px] text-slate-400">Evaluating visual densities & spices...</p>
                      <p className="text-[9px] text-slate-500 italic">Predicting Vitamin B12 and Potassium ratios</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-center gap-3 w-full" id="camera-ctrl-grids">
                {!isWebcamActive && !imagePreview && (
                  <button
                    id="open-webcam-btn"
                    onClick={handleStartWebcam}
                    className="flex items-center space-x-1.5 bg-zinc-90 w-auto hover:bg-zinc-800 border border-white/5 bg-zinc-900 text-white font-bold text-xs py-3 px-5 rounded-2xl cursor-pointer transition-all"
                  >
                    <Camera className="h-4 w-4" />
                    <span>Open Device Camera</span>
                  </button>
                )}

                {isWebcamActive && (
                  <button
                    id="capture-frame-btn"
                    onClick={handleCaptureSnapshot}
                    className="flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-3.5 px-6 rounded-2xl cursor-pointer transition-all animate-pulse shadow-lg"
                  >
                    <CheckCircle2 className="h-4.5 w-4.5" />
                    <span>Capture Snap</span>
                  </button>
                )}

                {!isWebcamActive && (
                  <button
                    id="trigger-file-upload"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center space-x-1.5 border border-white/10 bg-zinc-900/60 hover:bg-zinc-800 text-slate-200 font-bold text-xs py-3 px-5 rounded-2xl cursor-pointer transition-all"
                  >
                    <Upload className="h-4 w-4 text-slate-400" />
                    <span>Upload File</span>
                  </button>
                )}

                {(isWebcamActive || imagePreview) && (
                  <button
                    id="reset-cam-btn"
                    onClick={() => {
                      handleStopWebcam();
                      setImagePreview(null);
                      setAiResult(null);
                      setAiError(null);
                    }}
                    className="flex items-center space-x-1 border border-rose-500/25 text-rose-400 hover:bg-rose-950/20 font-bold text-xs py-3 px-4 rounded-2xl cursor-pointer transition-all"
                  >
                    <X className="h-4 w-4" />
                    <span>Reset</span>
                  </button>
                )}

                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileUpload} 
                  accept="image/*" 
                  className="hidden" 
                />
              </div>

              {aiError && (
                <div className="w-full bg-rose-950/40 border border-rose-550/20 p-4 rounded-2xl flex items-start space-x-2.5">
                  <AlertTriangle className="h-5 w-5 text-rose-400 flex-shrink-0 mt-0.5 animate-bounce" />
                  <div className="text-xs text-rose-300 space-y-1">
                    <span className="font-extrabold block">AI Shield Warning:</span>
                    <p>{aiError}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Right side: AI Results Preview */}
            <div className="bg-zinc-900/30 border border-white/5 rounded-3xl p-5 flex flex-col justify-center min-h-[300px]">
              {!aiResult ? (
                <div className="text-center py-12">
                  <Sparkles className="h-12 w-12 text-slate-650 mx-auto mb-3 animate-pulse" />
                  <h4 className="font-bold text-slate-300 text-sm">Waiting for Photo</h4>
                  <p className="text-xs text-slate-500 mt-1.5 max-w-[280px] mx-auto leading-relaxed">
                    Capture or drop a snapshot on the left. The neural analyzer reports macro and trace ranges instantly.
                  </p>
                </div>
              ) : (
                <div className="space-y-5 animate-fade-in" id="ai-vision-results">
                  {/* Confidence block */}
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md">
                        AI Certified Dish Matches
                      </span>
                      <h3 className="font-black text-xl text-slate-100 mt-1">{aiResult.foodName}</h3>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] font-bold text-slate-500 block">Confidence</span>
                      <span className="text-sm font-black text-slate-300 font-mono">
                        {Math.round(aiResult.confidence * 100)}%
                      </span>
                    </div>
                  </div>

                  {/* Suitability text */}
                  <p className="text-xs text-slate-300 bg-zinc-950 border border-white/5 p-3 rounded-xl leading-relaxed italic">
                    💡 &ldquo;{aiResult.explanation}&rdquo;
                  </p>

                  {/* Specs grids */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="bg-zinc-950 border border-white/5 p-2.5 rounded-2xl text-center">
                      <span className="text-[9px] uppercase font-bold text-slate-500">Calories</span>
                      <span className="block text-sm font-extrabold text-rose-550 font-mono mt-0.5">
                        {Math.round(aiResult.calories * aiServings)} kcal
                      </span>
                    </div>
                    <div className="bg-zinc-950 border border-white/5 p-2.5 rounded-2xl text-center">
                      <span className="text-[9px] uppercase font-bold text-slate-500 font-sans">Protein</span>
                      <span className="block text-sm font-extrabold text-blue-400 font-mono mt-0.5">
                        {(aiResult.protein * aiServings).toFixed(1)}g
                      </span>
                    </div>
                    <div className="bg-zinc-950 border border-white/5 p-2.5 rounded-2xl text-center">
                      <span className="text-[9px] uppercase font-bold text-slate-500">Carbs</span>
                      <span className="block text-sm font-extrabold text-amber-400 font-mono mt-0.5">
                        {(aiResult.carbs * aiServings).toFixed(1)}g
                      </span>
                    </div>
                    <div className="bg-zinc-950 border border-white/5 p-2.5 rounded-2xl text-center">
                      <span className="text-[9px] uppercase font-bold text-slate-500">Fat</span>
                      <span className="block text-sm font-extrabold text-slate-350 font-mono mt-0.5">
                        {(aiResult.fat * aiServings).toFixed(1)}g
                      </span>
                    </div>
                  </div>

                  {/* Portioning settings */}
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1" htmlFor="ai-meal-type">
                        Log Window
                      </label>
                      <select
                        id="ai-meal-type"
                        value={selectedAiMealType}
                        onChange={(e) => setSelectedAiMealType(e.target.value as any)}
                        className="w-full bg-zinc-950 text-white border border-white/10 focus:border-emerald-500 rounded-xl text-xs font-semibold p-2.5 outline-none tracking-tight cursor-pointer"
                      >
                        <option value="Breakfast">Breakfast</option>
                        <option value="Lunch">Lunch</option>
                        <option value="Dinner">Dinner</option>
                        <option value="Snacks">Snack</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1" htmlFor="ai-servings">
                        Servings Ratio
                      </label>
                      <input
                        id="ai-servings"
                        type="number"
                        step="0.25"
                        min="0.25"
                        max="10"
                        value={aiServings}
                        onChange={(e) => setAiServings(parseFloat(e.target.value) || 1)}
                        className="w-full bg-zinc-950 text-white border border-white/10 focus:border-emerald-500 rounded-xl text-xs font-bold p-2.5 outline-none font-mono text-center"
                      />
                    </div>

                    <div className="flex items-end">
                      <button
                        id="commit-ai-meal-btn"
                        onClick={handleCommitAiMeal}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-3.5 rounded-xl transition-all cursor-pointer shadow-md text-center"
                      >
                        Add to Log
                      </button>
                    </div>
                  </div>

                  {/* Health Suitability advisory details */}
                  <div className="bg-emerald-950/40 border border-emerald-500/20 rounded-xl p-3 text-[11px] text-emerald-300 leading-relaxed font-semibold">
                    🔍 Suitability Warning: {aiResult.healthSuitabilityMessage}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== SCREEN MODE (STANDARD DATABASE LOGGING) ==================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Search & Food Catalogue */}
        <div className="bg-[#0b0b0b]/90 border border-white/8 rounded-3xl p-6 shadow-xl lg:col-span-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className="font-bold text-slate-250 text-base flex items-center">
              <Utensils className="h-4.5 w-4.5 text-emerald-450 mr-2 animate-pulse" />
              Indian Culinary Database
            </h3>
            
            {/* Search inputs */}
            <div className="relative flex-1 sm:max-w-xs">
              <input
                id="food-search-query"
                type="text"
                placeholder="Search roti, paneer, dosa, chai..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-zinc-950 text-white border border-white/10 focus:border-emerald-500 rounded-2xl text-xs font-semibold pl-9 pr-4 py-2.5 outline-none transition-all"
              />
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
            </div>
          </div>

          {/* Filters category */}
          <div className="space-y-2">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-550 block font-sans">Filter Cuisine Class</span>
            <div className="flex flex-wrap gap-1.5" id="category-tabs-container">
              {categories.map((cat) => (
                <button
                  id={`btn-cat-${cat.replace(/\s+/g, '-').toLowerCase()}`}
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
                    selectedCategory === cat 
                      ? 'bg-gradient-to-r from-emerald-500 to-emerald-400 text-neutral-950 font-bold shadow-sm' 
                      : 'bg-zinc-900/60 hover:bg-zinc-800 text-slate-300'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Region settings */}
          <div className="space-y-2">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-555 block">Filter Regional Cuisines</span>
            <div className="flex flex-wrap gap-1.5" id="region-tags-container">
              {regions.map((reg) => (
                <button
                  id={`btn-reg-${reg.toLowerCase()}`}
                  key={reg}
                  onClick={() => setSelectedRegion(reg)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
                    selectedRegion === reg 
                      ? 'bg-gradient-to-r from-indigo-500 to-indigo-400 text-white font-bold shadow-sm' 
                      : 'bg-zinc-900/60 hover:bg-zinc-800 text-slate-300 border border-white/5'
                  }`}
                >
                  {reg}
                </button>
              ))}
            </div>
          </div>

          {/* Dishes catalog layout */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-96 overflow-y-auto pr-1" id="food-list-catalogue">
            {filteredFoods.map((food) => (
              <div 
                key={food.id}
                onClick={() => {
                  setSelectedFood(food);
                  setServings(1);
                }}
                className={`border rounded-2xl p-3.5 flex flex-col justify-between cursor-pointer transition-all text-left ${
                  selectedFood?.id === food.id 
                    ? 'border-emerald-500/80 bg-emerald-500/5 shadow-md' 
                    : 'border-white/5 hover:border-white/12 bg-[#121212]/30'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[9px] uppercase font-bold text-indigo-400 mr-2">{food.region}</span>
                      <span className="text-[9px] uppercase font-semibold text-slate-500">{food.category}</span>
                      <h4 className="font-extrabold text-sm text-slate-200 mt-0.5">{food.name}</h4>
                    </div>
                    <span className="text-xs font-bold text-slate-300 font-mono bg-zinc-950 border border-white/5 px-1.5 py-0.5 rounded-md">
                      {food.calories} <span className="text-[10px] font-semibold text-slate-500 font-sans">kcal</span>
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">{food.description}</p>
                </div>

                <div className="flex items-center justify-between pt-3 mt-2 border-t border-white/5 text-[10px] text-slate-500 font-medium">
                  <span>Serving: {food.servingSize}g per {food.servingUnit}</span>
                  <span className="text-emerald-450 font-black flex items-center">
                    Select <ChevronRight className="h-3.5 w-3.5 ml-0.5" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Logging Detail & Preview Config */}
        <div className="lg:col-span-4 font-sans" id="log-details-panel">
          {selectedFood ? (
            <div className="bg-[#0b0b0b]/90 border border-emerald-500/15 rounded-3xl p-6 shadow-xl space-y-5 animate-fade-in">
              <div className="flex items-start justify-between">
                <div>
                  <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md">
                    Configure Log Portion
                  </span>
                  <h3 className="font-extrabold text-base text-slate-200 mt-2">{selectedFood.name}</h3>
                </div>
                <button
                  id="close-food-preview"
                  onClick={() => setSelectedFood(null)}
                  className="text-slate-500 hover:text-rose-400 p-1.5 rounded-xl hover:bg-white/5 cursor-pointer"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>

              {/* Servings selection */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-450 uppercase tracking-wider mb-1.5" htmlFor="logged-meal-type">
                    Meal Window
                  </label>
                  <select
                    id="logged-meal-type"
                    value={activeMealType}
                    onChange={(e) => setActiveMealType(e.target.value as any)}
                    className="w-full bg-zinc-950 text-white border border-white/10 focus:border-emerald-500 rounded-xl text-xs font-semibold p-2.5 outline-none tracking-tight cursor-pointer"
                  >
                    <option value="Breakfast">Breakfast</option>
                    <option value="Lunch">Lunch</option>
                    <option value="Dinner">Dinner</option>
                    <option value="Snacks">Snack</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-slate-455 uppercase tracking-wider mb-1.5" htmlFor="logged-servings">
                    How many {selectedFood.servingUnit}s?
                  </label>
                  <input
                    id="logged-servings"
                    type="number"
                    step="0.25"
                    min="0.25"
                    max="10"
                    placeholder="E.g. 1.5"
                    value={servings}
                    onChange={(e) => setServings(parseFloat(e.target.value) || 1)}
                    className="w-full bg-zinc-950 text-white border border-white/10 focus:border-emerald-500 rounded-xl text-xs font-bold p-2.5 outline-none font-mono text-center"
                  />
                </div>
              </div>

              {/* Live Preview Specs */}
              <div className="bg-zinc-900/60 border border-white/5 p-4 rounded-2xl space-y-3.5">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Portioned nutritional forecast</span>
                
                {/* Calories total */}
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-400">Total Calories</span>
                  <span className="font-extrabold text-sm text-rose-550 font-mono">
                    {Math.round(selectedFood.calories * servings)} kcal
                  </span>
                </div>

                {/* Macros grids */}
                <div className="grid grid-cols-3 gap-2 text-center" id="macros-forecast-row">
                  <div className="bg-zinc-950 p-2 rounded-xl border border-white/5">
                    <span className="text-[9px] uppercase font-bold text-slate-500">Protein</span>
                    <span className="block text-xs font-extrabold text-blue-400 font-mono mt-0.5">
                      {(selectedFood.protein * servings).toFixed(1)}g
                    </span>
                  </div>
                  <div className="bg-zinc-950 p-2 rounded-xl border border-white/5">
                    <span className="text-[9px] uppercase font-bold text-slate-500">Carbs</span>
                    <span className="block text-xs font-extrabold text-amber-400 font-mono mt-0.5">
                      {(selectedFood.carbs * servings).toFixed(1)}g
                    </span>
                  </div>
                  <div className="bg-zinc-950 p-2 rounded-xl border border-white/5">
                    <span className="text-[9px] uppercase font-bold text-slate-500">Fat</span>
                    <span className="block text-xs font-extrabold text-slate-350 font-mono mt-0.5">
                      {(selectedFood.fat * servings).toFixed(1)}g
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-white/5 text-[10px] text-slate-400 font-medium flex justify-between">
                  <span>Cumulative Fiber:</span>
                  <span className="font-bold text-emerald-400 font-mono">{((selectedFood.fiber || 0) * servings).toFixed(1)}g</span>
                </div>
              </div>

              {/* Action */}
              <button
                id="confirm-standard-log-btn"
                onClick={handleLogStandardFood}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs py-3.5 rounded-2xl transition-all shadow-md hover:shadow-emerald-550/10 cursor-pointer text-center"
              >
                Log to Daily Diary
              </button>
            </div>
          ) : (
            <div className="bg-[#0b0b0b]/90 border border-white/8 rounded-3xl p-6 shadow-xl text-center py-16 text-slate-300 flex flex-col items-center justify-center h-full min-h-[300px]">
              <Utensils className="h-10 w-10 text-slate-650 mb-3 animate-bounce" />
              <h4 className="font-bold text-sm text-slate-300">No Item Configured</h4>
              <p className="text-xs text-slate-500 mt-1 max-w-[200px] leading-relaxed">
                Highlight or select any Indian dish on the left to set and log its dynamic portion parameters.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ==================== CURRENT DIARY LOG ==================== */}
      <div className="bg-[#0b0b0b]/90 border border-white/8 rounded-3xl p-6 shadow-xl" id="diary-panel">
        <h3 className="font-bold text-slate-200 mb-4 text-base flex items-center">
          <CheckCircle2 className="h-5 w-5 text-emerald-450 mr-2 animate-pulse" />
          Today&apos;s Diet Diary logs
        </h3>

        {loggedMeals.length === 0 ? (
          <div className="text-center py-10 bg-zinc-950/40 border border-dashed border-white/10 rounded-2xl">
            <Utensils className="h-8 w-8 text-slate-650 mx-auto mb-2" />
            <p className="text-xs font-bold text-slate-450">Your food logger is currently empty for today.</p>
            <p className="text-[10px] text-slate-550 mt-1 font-mono">Start scanning or search items above to calculate dynamic micronutrient metrics.</p>
          </div>
        ) : (
          <div className="divide-y divide-white/5 overflow-x-auto pr-1" id="logged-meals-diary">
            {['Breakfast', 'Lunch', 'Dinner', 'Snacks'].map((mealOption) => {
              const occurrences = loggedMeals.filter(m => m.mealType === mealOption);
              if (occurrences.length === 0) return null;

              return (
                <div key={mealOption} className="py-4 first:pt-0 last:pb-0 font-sans">
                  <h4 className="text-[11px] font-black text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-md inline-block mb-3.5">
                    {mealOption}
                  </h4>

                  <div className="space-y-2">
                    {occurrences.map((item) => (
                      <div key={item.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 bg-zinc-950/60 rounded-2xl border border-white/5 gap-3 hover:border-white/10 transition-all">
                        <div className="flex items-center space-x-3">
                          <div className="p-2.5 bg-zinc-900 border border-white/5 text-slate-300 rounded-xl flex-shrink-0">
                            <Utensils className="h-4.5 w-4.5" />
                          </div>
                          <div>
                            <span className="font-bold text-sm text-slate-200">{item.name}</span>
                            <span className="text-[10px] text-slate-500 block font-bold">
                              Portion: {item.servings} x standard serving factor ({item.category})
                            </span>
                          </div>
                        </div>

                        {/* Specs row */}
                        <div className="flex flex-wrap items-center gap-2 sm:gap-4 justify-between sm:justify-end">
                          <div className="flex items-center space-x-2 border-r pr-3 border-white/10 font-mono text-xs">
                            <div className="text-right">
                              <span className="text-[9px] text-slate-550 block font-sans">Calories</span>
                              <span className="font-bold text-rose-400">{item.calories} kcal</span>
                            </div>
                            <div className="text-right pl-3 border-l border-white/10">
                              <span className="text-[9px] text-slate-555 block font-sans">Protein</span>
                              <span className="font-bold text-blue-400">{item.protein}g</span>
                            </div>
                            <div className="text-right pl-3 border-l border-white/10">
                              <span className="text-[9px] text-slate-555 block font-sans">Fiber</span>
                              <span className="font-bold text-emerald-450">{item.fiber}g</span>
                            </div>
                          </div>

                          <button
                            id={`delete-meal-entry-${item.id}`}
                            onClick={() => onRemoveMealLog(item.id)}
                            className="bg-zinc-900 hover:bg-rose-950/50 hover:text-rose-400 text-slate-500 border border-white/5 p-2 rounded-xl transition-all cursor-pointer shadow-sm"
                            title="Remove log entry"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
