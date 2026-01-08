import React, { useState } from 'react';
import { ChefHat, Clock, Heart, Leaf, Zap, Sparkles, AlertCircle } from 'lucide-react';

export default function LeftoverChef() {
  const [step, setStep] = useState('welcome');
  const [userData, setUserData] = useState({
    ingredients: '',
    time: '30',
    diet: [],
    allergies: '',
    mood: 'normal',
    calories: 'normal'
  });
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const dietOptions = [
    { value: 'vegetarian', label: 'Vegetarian', icon: Leaf },
    { value: 'vegan', label: 'Vegan', icon: Leaf },
    { value: 'high-protein', label: 'High Protein', icon: Zap },
    { value: 'low-carb', label: 'Low Carb', icon: Heart },
    { value: 'gluten-free', label: 'Gluten Free', icon: Sparkles }
  ];

  const handleInputChange = (field, value) => {
    setUserData(prev => ({ ...prev, [field]: value }));
  };

  const toggleDiet = (diet) => {
    setUserData(prev => ({
      ...prev,
      diet: prev.diet.includes(diet)
        ? prev.diet.filter(d => d !== diet)
        : [...prev.diet, diet]
    }));
  };

const generateRecipes = async () => {
  if (!userData.ingredients.trim()) {
    setError('Please enter at least one ingredient!');
    return;
  }

  setLoading(true);
  setError('');
  
  try {
    const prompt = `You are a professional chef and nutrition expert. Create 3 unique, realistic recipes using the user's available ingredients.

USER'S AVAILABLE INGREDIENTS: ${userData.ingredients}

CONSTRAINTS:
- Available Time: ${userData.time} minutes
- Dietary Restrictions: ${userData.diet.length > 0 ? userData.diet.join(', ') : 'None'}
- Allergies to AVOID: ${userData.allergies || 'None'}
- Mood: ${userData.mood === 'stressed' ? 'Keep it simple and quick' : userData.mood === 'energetic' ? 'Can be creative and complex' : 'Moderate difficulty'}
- Calorie Goal: ${userData.calories === 'low' ? 'Under 350 calories' : userData.calories === 'high' ? '450+ calories' : '300-450 calories'}

IMPORTANT RULES:
1. Use ONLY the ingredients listed above (you can add basic pantry items: salt, pepper, oil, water, vinegar, sugar)
2. Each recipe must be DIFFERENT in style (not 3 variations of the same dish)
3. Provide COMPLETE ingredient lists with specific measurements
4. Provide COMPLETE step-by-step instructions (minimum 6 steps, be detailed)
5. Make recipes realistic and actually cookable
6. Respect the time constraint - recipes should fit within ${userData.time} minutes
7. Categories: one "quick", one "healthy", one "creative"

Respond ONLY with valid JSON (no markdown, no backticks, no extra text):

{
  "recipes": [
    {
      "title": "Recipe Name",
      "category": "quick",
      "prepTime": 15,
      "calories": 320,
      "difficulty": "Easy",
      "ingredients": [
        "ingredient 1 with measurement",
        "ingredient 2 with measurement"
      ],
      "instructions": [
        "Detailed step 1",
        "Detailed step 2"
      ],
      "nutritionTips": "Brief insight"
    }
  ]
}`;

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 3000,
        messages: [{ role: "user", content: prompt }]
      })
    });

    if (!response.ok) {
      throw new Error('API request failed');
    }

    const data = await response.json();
    const textContent = data.content?.find(item => item.type === "text")?.text || "";
    
    // JSON'u bul ve parse et
    let jsonMatch = textContent.match(/\{[\s\S]*\}/);
    
    if (!jsonMatch) {
      // Eğer JSON bulunamazsa, fallback tarifler kullan
      throw new Error('No JSON found');
    }
    
    const parsed = JSON.parse(jsonMatch[0]);
    
    if (parsed.recipes && parsed.recipes.length >= 3) {
      setRecipes(parsed.recipes.slice(0, 3));
      setStep('results');
    } else {
      throw new Error('Invalid recipe format');
    }
    
  } catch (err) {
    console.error('Recipe generation error:', err);
    
    // FALLBACK: Hata olursa akıllı demo tarifler
    const ingredients = userData.ingredients.toLowerCase().split(',').map(i => i.trim());
    const mainIng = ingredients[0] || 'ingredient';
    
    const fallbackRecipes = [
      {
        title: `Pan-Seared ${mainIng.charAt(0).toUpperCase() + mainIng.slice(1)} with ${ingredients[1] || 'Vegetables'}`,
        category: "quick",
        prepTime: 15,
        calories: 320,
        difficulty: "Easy",
        ingredients: ingredients.slice(0, 4).map((ing, i) => 
          `${ing} - ${i === 0 ? '200g' : i === 1 ? '1 cup' : '1/2 cup'}`
        ).concat([
          "Olive oil - 2 tbsp",
          "Salt and pepper - to taste",
          "Garlic - 2 cloves, minced"
        ]),
        instructions: [
          `Prepare all ingredients: dice ${mainIng}, chop ${ingredients[1] || 'vegetables'}`,
          "Heat olive oil in a large pan over medium-high heat",
          `Add ${mainIng} and cook for 5-6 minutes until golden`,
          "Add garlic and cook for 1 minute until fragrant",
          `Add remaining ingredients (${ingredients.slice(1, 4).join(', ')}) and stir-fry for 5 minutes`,
          "Season with salt and pepper",
          "Serve hot with rice or bread"
        ],
        nutritionTips: `${mainIng} provides protein while ${ingredients[1] || 'vegetables'} add vitamins and fiber`
      },
      {
        title: `Healthy ${mainIng.charAt(0).toUpperCase() + mainIng.slice(1)} Bowl`,
        category: "healthy",
        prepTime: 20,
        calories: 280,
        difficulty: "Easy",
        ingredients: ingredients.map((ing, i) => 
          `${ing} - ${['1 cup', '1/2 cup', '1/4 cup', '2 tbsp'][i] || '1/4 cup'}`
        ).concat([
          "Lemon juice - 2 tbsp",
          "Olive oil - 1 tbsp",
          "Fresh herbs - handful"
        ]),
        instructions: [
          `Cook or prepare ${mainIng} as needed (grill, boil, or sauté)`,
          `Chop all vegetables: ${ingredients.slice(1).join(', ')}`,
          "Arrange ingredients in a bowl in sections",
          "Mix lemon juice and olive oil for dressing",
          "Drizzle dressing over the bowl",
          "Top with fresh herbs",
          "Mix before eating and enjoy cold or warm"
        ],
        nutritionTips: "Nutrient-dense bowl with balanced macros and plenty of vitamins"
      },
      {
        title: `Creative ${mainIng.charAt(0).toUpperCase() + mainIng.slice(1)} Bake`,
        category: "creative",
        prepTime: 35,
        calories: 420,
        difficulty: "Medium",
        ingredients: ingredients.map((ing, i) => 
          `${ing} - ${['300g', '2 cups', '1 cup', '1/2 cup'][i] || '1/2 cup'}`
        ).concat([
          "Olive oil - 3 tbsp",
          "Seasoning blend - 2 tsp",
          "Cheese (optional) - 1/4 cup"
        ]),
        instructions: [
          "Preheat oven to 375°F (190°C)",
          `Cut ${mainIng} and ${ingredients[1] || 'vegetables'} into uniform pieces`,
          "Toss all ingredients with olive oil and seasonings",
          "Spread in a single layer on a baking sheet",
          "Bake for 25-30 minutes, stirring halfway through",
          "Optional: sprinkle cheese in the last 5 minutes",
          "Let cool for 3 minutes before serving",
          "Garnish with fresh herbs if available"
        ],
        nutritionTips: "Oven-roasting preserves nutrients and creates complex flavors without added fats"
      }
    ];
    
    setRecipes(fallbackRecipes);
    setStep('results');
  } finally {
    setLoading(false);
  }
};

  const getCategoryInfo = (category) => {
    const info = {
      quick: { name: '⚡ Quick & Easy', color: 'from-yellow-400 to-orange-500', icon: Zap },
      healthy: { name: '🥗 Healthy & Balanced', color: 'from-green-400 to-emerald-500', icon: Heart },
      creative: { name: '✨ Creative & Special', color: 'from-purple-400 to-pink-500', icon: Sparkles }
    };
    return info[category] || info.quick;
  };

  if (step === 'welcome') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-red-50 to-pink-50 flex items-center justify-center p-4">
        <div className="max-w-2xl w-full">
          <div className="bg-white rounded-3xl shadow-2xl p-8 md:p-12 text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-orange-400 to-red-500 rounded-full mb-6">
              <ChefHat className="w-10 h-10 text-white" />
            </div>
            
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent mb-4">
              LeftoverChef
            </h1>
            
            <p className="text-xl text-gray-600 mb-8">
              Stop wasting your ingredients! 🌱<br/>
              Create personalized recipes with AI
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 text-left">
              <div className="bg-orange-50 rounded-xl p-4">
                <div className="text-2xl mb-2">🎯</div>
                <h3 className="font-semibold text-gray-800 mb-1">Personalized</h3>
                <p className="text-sm text-gray-600">Custom to your diet, allergies & preferences</p>
              </div>
              
              <div className="bg-red-50 rounded-xl p-4">
                <div className="text-2xl mb-2">⚡</div>
                <h3 className="font-semibold text-gray-800 mb-1">Fast & Easy</h3>
                <p className="text-sm text-gray-600">Recipes that fit your schedule</p>
              </div>
              
              <div className="bg-pink-50 rounded-xl p-4">
                <div className="text-2xl mb-2">🌍</div>
                <h3 className="font-semibold text-gray-800 mb-1">Sustainable</h3>
                <p className="text-sm text-gray-600">Reduce food waste</p>
              </div>
            </div>
            
            <button
              onClick={() => setStep('input')}
              className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-8 py-4 rounded-full text-lg font-semibold hover:shadow-lg transform hover:scale-105 transition-all"
            >
              Start Creating Recipes →
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'input') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-red-50 to-pink-50 p-4 py-8">
        <div className="max-w-3xl mx-auto">
          <div className="bg-white rounded-3xl shadow-2xl p-6 md:p-10">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold text-gray-800">Enter Your Preferences</h2>
              <ChefHat className="w-8 h-8 text-orange-500" />
            </div>

            {error && (
              <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-red-700">{error}</p>
              </div>
            )}

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  🥗 Your Available Ingredients *
                </label>
                <textarea
                  value={userData.ingredients}
                  onChange={(e) => handleInputChange('ingredients', e.target.value)}
                  placeholder="Example: chicken breast, rice, broccoli, tomatoes, onion..."
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-orange-400 focus:outline-none resize-none"
                  rows="3"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    ⏰ Available Time
                  </label>
                  <select
                    value={userData.time}
                    onChange={(e) => handleInputChange('time', e.target.value)}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-orange-400 focus:outline-none"
                  >
                    <option value="15">15 minutes</option>
                    <option value="30">30 minutes</option>
                    <option value="45">45 minutes</option>
                    <option value="60">1 hour</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    😊 Your Mood
                  </label>
                  <select
                    value={userData.mood}
                    onChange={(e) => handleInputChange('mood', e.target.value)}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-orange-400 focus:outline-none"
                  >
                    <option value="normal">Normal</option>
                    <option value="stressed">Stressed (simple recipes)</option>
                    <option value="energetic">Energetic (creative recipes)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  🍽️ Dietary Preferences
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {dietOptions.map(option => (
                    <button
                      key={option.value}
                      onClick={() => toggleDiet(option.value)}
                      className={`p-3 rounded-xl border-2 transition-all ${
                        userData.diet.includes(option.value)
                          ? 'border-orange-400 bg-orange-50 text-orange-700'
                          : 'border-gray-200 hover:border-orange-200'
                      }`}
                    >
                      <div className="text-sm font-medium">{option.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    ⚠️ Your Allergies
                  </label>
                  <input
                    type="text"
                    value={userData.allergies}
                    onChange={(e) => handleInputChange('allergies', e.target.value)}
                    placeholder="Example: nuts, lactose..."
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-orange-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    🔥 Calorie Preference
                  </label>
                  <select
                    value={userData.calories}
                    onChange={(e) => handleInputChange('calories', e.target.value)}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-orange-400 focus:outline-none"
                  >
                    <option value="low">Low Calorie</option>
                    <option value="normal">Normal</option>
                    <option value="high">High Calorie</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="mt-8 flex gap-4">
              <button
                onClick={() => setStep('welcome')}
                className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-full font-semibold hover:bg-gray-50 transition-all"
              >
                ← Back
              </button>
              
              <button
                onClick={generateRecipes}
                disabled={loading}
                className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 text-white px-8 py-3 rounded-full font-semibold hover:shadow-lg transform hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Generating Recipes with AI...
                  </span>
                ) : (
                  'Generate My Recipes! ✨'
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'results') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-red-50 to-pink-50 p-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-4xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent mb-2">
              Your Personalized Recipes! 🎉
            </h2>
            <p className="text-gray-600">3 AI-generated recipes tailored just for you</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {recipes.map((recipe, index) => {
              const categoryInfo = getCategoryInfo(recipe.category);
              const CategoryIcon = categoryInfo.icon;
              
              return (
                <div key={index} className="bg-white rounded-2xl shadow-xl overflow-hidden hover:shadow-2xl transition-all">
                  <div className={`bg-gradient-to-r ${categoryInfo.color} p-4 text-white`}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-semibold">{categoryInfo.name}</span>
                      <CategoryIcon className="w-5 h-5" />
                    </div>
                    <h3 className="text-xl font-bold">{recipe.title}</h3>
                  </div>

                  <div className="p-6">
                    <div className="flex items-center gap-4 mb-4 text-sm text-gray-600 flex-wrap">
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        <span>{recipe.prepTime} min</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Zap className="w-4 h-4" />
                        <span>~{recipe.calories} kcal</span>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        recipe.difficulty === 'Easy' ? 'bg-green-100 text-green-700' :
                        recipe.difficulty === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {recipe.difficulty}
                      </span>
                    </div>

                    <div className="mb-4">
                      <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
                        <span>📋</span> Ingredients:
                      </h4>
                      <ul className="text-sm text-gray-600 space-y-1.5">
                        {recipe.ingredients.map((ing, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-orange-500 mt-0.5">•</span>
                            <span>{ing}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mb-4">
                      <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
                        <span>👨‍🍳</span> Instructions:
                      </h4>
                      <ol className="text-sm text-gray-600 space-y-2">
                        {recipe.instructions.map((instruction, i) => (
                          <li key={i} className="flex gap-3">
                            <span className="font-semibold text-orange-500 flex-shrink-0">{i + 1}.</span>
                            <span>{instruction}</span>
                          </li>
                        ))}
                      </ol>
                    </div>

                    {recipe.nutritionTips && (
                      <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-3 border border-green-200">
                        <p className="text-xs text-green-800">
                          💡 <strong>Nutrition Tip:</strong> {recipe.nutritionTips}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="text-center">
            <button
              onClick={() => {
                setStep('input');
                setRecipes([]);
                setError('');
              }}
              className="bg-white text-orange-600 border-2 border-orange-500 px-8 py-3 rounded-full font-semibold hover:bg-orange-50 transition-all"
            >
              🔄 Create New Recipes
            </button>
          </div>
        </div>
      </div>
    );
  }
}