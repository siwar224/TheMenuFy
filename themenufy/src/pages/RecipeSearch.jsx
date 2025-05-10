import React, { useState } from 'react';
import axios from 'axios';
import PageLayout from "../components/PageLayout";

const RecipeSearch = () => {
  const [ingredients, setIngredients] = useState('');
  const [recipes, setRecipes] = useState([]);
  const [selectedRecipe, setSelectedRecipe] = useState(null);

  const handleSearch = async () => {
    const res = await axios.get(`http://localhost:5000/api/spoonacular/search-recipes`, {
      params: { ingredients }
    });
    setRecipes(res.data);
    setSelectedRecipe(null); // clear previous selection
  };

  const handleRecipeClick = async (id) => {
    const res = await axios.get(`http://localhost:5000/api/spoonacular/get-recipe/${id}`);
    setSelectedRecipe(res.data);
  };

  return (
    <PageLayout title="Search Recipes by Ingredients">
      <div className="w-full max-w-xl mx-auto bg-white bg-opacity-90 rounded-xl shadow-lg p-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <input
            type="text"
            placeholder="e.g. tomato, cheese"
            className="flex-1 p-3 border rounded-lg"
            value={ingredients}
            onChange={(e) => setIngredients(e.target.value)}
          />
          <button
            className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition"
            onClick={handleSearch}
          >
            Search Recipes
          </button>
        </div>
      </div>

      <div className="mt-10 w-full max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {recipes.map((r) => (
          <div
            key={r.id}
            className="cursor-pointer bg-white bg-opacity-90 rounded-xl shadow-md p-4 hover:shadow-lg transition"
            onClick={() => handleRecipeClick(r.id)}
          >
            <img src={r.image} alt={r.title} className="w-full h-48 object-cover rounded-md" />
            <h3 className="mt-3 text-lg font-semibold text-center">{r.title}</h3>
          </div>
        ))}
      </div>

      {selectedRecipe && (
        <div className="mt-12 max-w-4xl mx-auto bg-white p-6 rounded-xl shadow-lg">
          <h2 className="text-2xl font-bold mb-4">{selectedRecipe.title}</h2>
          <img src={selectedRecipe.image} alt={selectedRecipe.title} className="w-full h-64 object-cover rounded-md mb-6" />
          <p className="mb-4" dangerouslySetInnerHTML={{ __html: selectedRecipe.summary }}></p>
          <p className="font-semibold">🕒 Ready in: {selectedRecipe.readyInMinutes} minutes</p>
          <p className="font-semibold">🍽️ Servings: {selectedRecipe.servings}</p>
          <p className="font-semibold">🥗 Diets: {selectedRecipe.diets.join(', ') || 'None'}</p>

          <div className="mt-6">
            <h3 className="text-xl font-semibold mb-2">Instructions</h3>
            <div dangerouslySetInnerHTML={{ __html: selectedRecipe.instructions }} />
          </div>

          <div className="mt-6">
            <h3 className="text-xl font-semibold mb-2">Ingredients</h3>
            <ul className="list-disc list-inside">
              {selectedRecipe.extendedIngredients.map((ing) => (
                <li key={ing.id}>
                  {ing.original}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </PageLayout>
  );
};

export default RecipeSearch;
