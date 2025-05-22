import React, { useState } from 'react';
import axios from 'axios';
import PageLayout from "../components/PageLayout";
import Button from "../components/button"

const HealthProfileForm = () => {
  const [formData, setFormData] = useState({
    age: '',
    weight: '',
    height: '',
    gender: 'male',
    activity_level: '1.2',
    current_weight: '',
    desired_weight: '',
    timeframe: '30',
    allergies: ''
  });

  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResults(null);

    try {
      const response = await axios.post(' http://127.0.0.1:5000/recommend', formData, {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (response.data.status === 'success') {
        setResults(response.data);
      } else {
        throw new Error(response.data.message || 'Unknown error occurred');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to get recommendations');
      console.error('API Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const renderMealCard = (meal) => (
    <div key={meal.name} className="border border-white rounded-lg p-6 mb-6 bg-tansparent shadow-sm hover:shadow-md transition-shadow duration-300">
      <h3 className="text-xl font-semibold text-white mb-2">{meal.name}</h3>
      <p className="text-red-500 font-medium mb-4">{meal.calories} Calories</p>
      <div className="flex gap-6 mb-4 text-blue-500 font-medium">
        <span>Protein: {meal.protein}g</span>
        <span>Carbs: {meal.carbs}g</span>
        <span>Fat: {meal.fat}g</span>
      </div>
      <div className="mb-4">
        <h4 className="text-white font-medium mb-2">Ingredients:</h4>
        <ul className="list-disc pl-5 space-y-1">
          {meal.ingredients.map((ingredient, i) => (
            <li key={i} className="text-white">{ingredient}</li>
          ))}
        </ul>
      </div>
      <div>
        <h4 className="text-white font-medium mb-2">Steps:</h4>
        <ol className="list-decimal pl-5 space-y-1">
          {meal.steps.map((step, i) => (
            <li key={i} className="text-white">{step}</li>
          ))}
        </ol>
      </div>
    </div>
  );

  return (
    <PageLayout title="Personalized Meal Planner">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="bg-transparent rounded-xl shadow-md p-8 mb-10">
          <h2 className="text-2xl font-semibold text-red-400 mb-6">Your Health Profile</h2>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
              <div>
                <label className="block text-white font-medium mb-2">Age</label>
                <input
                  type="number"
                  name="age"
                  value={formData.age}
                  onChange={handleChange}
                  required
                  min="1"
                  className="w-full px-4 py-2 border border-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-white"
                />
              </div>
              
              <div>
                <label className="block text-white font-medium mb-2">Gender</label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition bg-transparent text-white"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>
              
              <div>
                <label className="block text-white font-medium mb-2">Weight (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  name="weight"
                  value={formData.weight}
                  onChange={handleChange}
                  required
                  min="1"
                  className="w-full px-4 py-2 border border-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-white"
                />
              </div>
              
              <div>
                <label className="block text-white font-medium mb-2">Height (m)</label>
                <input
                  type="number"
                  step="0.01"
                  name="height"
                  value={formData.height}
                  onChange={handleChange}
                  required
                  min="0.1"
                  className="w-full px-4 py-2 border border-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-white"
                />
              </div>
              
              <div>
                <label className="block text-white font-medium mb-2">Activity Level</label>
                <select
                  name="activity_level"
                  value={formData.activity_level}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition bg-transparent text-white"
                >
                  <option value="1.2">Sedentary (little or no exercise)</option>
                  <option value="1.375">Lightly active (light exercise 1-3 days/week)</option>
                  <option value="1.55">Moderately active (moderate exercise 3-5 days/week)</option>
                  <option value="1.725">Very active (hard exercise 6-7 days/week)</option>
                  <option value="1.9">Extra active (very hard exercise & physical job)</option>
                </select>
              </div>
              
              <div>
                <label className="block text-white font-medium mb-2">Current Weight (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  name="current_weight"
                  value={formData.current_weight}
                  onChange={handleChange}
                  required
                  min="1"
                  className="w-full px-4 py-2 border border-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition  text-white"
                />
              </div>
              
              <div>
                <label className="block text-white font-medium mb-2">Desired Weight (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  name="desired_weight"
                  value={formData.desired_weight}
                  onChange={handleChange}
                  required
                  min="1"
                  className="w-full px-4 py-2 border border-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition  text-white"
                />
              </div>
              
              <div>
                <label className="block text-white font-medium mb-2">Timeframe (days)</label>
                <input
                  type="number"
                  name="timeframe"
                  value={formData.timeframe}
                  onChange={handleChange}
                  required
                  min="1"
                  className="w-full px-4 py-2 border border-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-white"
                />
              </div>
            </div>
            
            <div className="mb-6">
              <label className="block text-white font-medium mb-2">Allergies (comma separated)</label>
              <input
                type="text"
                name="allergies"
                value={formData.allergies}
                onChange={handleChange}
                placeholder="e.g., peanuts, shellfish, dairy"
                className="w-full px-4 py-2 border border-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-white"
              />
            </div>
            
            <Button
              type="submit"
              disabled={loading}
              className={`w-full py-3 px-4 rounded-lg font-medium text-white transition ${loading ? 'bg-white cursor-not-allowed' : 'bg-blue-500 hover:bg-blue-600 active:bg-blue-700'}`}
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Generating Your Meal Plan...
                </span>
              ) : (
                'Get Personalized Meal Plan'
              )}
            </Button>
          </form>
        </div>
        
        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-8 font-medium">
            {error}
          </div>
        )}
        
        {results && (
          <div className="bg-white rounded-xl shadow-md p-8">
            <h2 className="text-2xl font-semibold text-white mb-6">Your Daily Meal Plan ({results.target_calories} Calories)</h2>
            
            {results.allergies.length > 0 && (
              <p className="text-white italic mb-6">
                <span className="font-medium">Note:</span> Filtered out recipes containing: {results.allergies.join(', ')}
              </p>
            )}
            
            {Object.entries(results.recommendations).map(([mealType, meals]) => (
              <div key={mealType} className="mb-10">
                <h3 className="text-xl font-semibold text-blue-500 border-b-2 border-blue-500 pb-2 mb-6">{mealType}</h3>
                
                <div className="space-y-6">
                  {meals.length > 0 ? (
                    meals.map(renderMealCard)
                  ) : (
                    <p className="text-white">No suitable {mealType.toLowerCase()} options found with your current filters.</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PageLayout>
  );
};

export default HealthProfileForm;