import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import PageLayout from '../components/PageLayout';
import AddReviewForm from '../components/AddReviewForm';

const MealKitDetailsPage = () => {
  const { id } = useParams();
  const [mealKit, setMealKit] = useState(null);
  const [servings, setServings] = useState(1);
  const [adjustedIngredients, setAdjustedIngredients] = useState([]);
  const [allergies, setAllergies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('ingredients');
  const [imageLoaded, setImageLoaded] = useState(false);
  const [reviews, setReviews] = useState([]); // ✅ Now it's correct (inside the function)
  const [error, setError] = useState(null);
const [personalSentiment, setPersonalSentiment] = useState(null);
const [globalSentiment, setGlobalSentiment] = useState(null);
const fetchReviews = async () => {
  try {
    const token = localStorage.getItem("token");
    const response = await fetch(`http://localhost:5000/api/reviews/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();
    setReviews(data.reviews || []);
    setPersonalSentiment(data.personalSentiment);
    setGlobalSentiment(data.globalSentiment);
  } catch (error) {
    console.error("Erreur lors du chargement des avis :", error);
  }
};
  
    useEffect(() => {
      fetchReviews();
    }, [id]);

  // Vibrant color palette
  const colors = {
    primary: '#FF6B6B',       // Coral red
    secondary: '#4ECDC4',     // Teal
    accent: '#FFE66D',        // Yellow
    dark: '#292F36',          // Dark slate
    light: '#F7FFF7',         // Off-white
    background: 'transparent',    // Light background
    warning: '#FF9F1C',       // Orange
    success: '#2EC4B6'        // Green-teal
  };

  const adjustIngredients = async (newServings) => {
    try {
      const response = await axios.put(`http://localhost:5000/api/mealKits/${id}/adjust/${newServings}`);
      setMealKit(response.data);

      if (response.data?.ingredients) {
        const ingredientsWithNames = await Promise.all(
          response.data.ingredients.map(async (ingredient) => {
            if (!ingredient.ingredient) {
              console.error('ID d\'ingrédient manquant:', ingredient);
              return null;
            }

            const ingredientResponse = await axios.get(`http://localhost:5000/api/ingredients/${ingredient.ingredient}`);
            return {
              ...ingredient,
              ingredient: ingredientResponse.data,
            };
          })
        );

        setAdjustedIngredients(ingredientsWithNames.filter(Boolean));
        extractAllergies(ingredientsWithNames);
      } else {
        setAdjustedIngredients([]);
      }
    } catch (error) {
      console.error('Erreur lors de l\'ajustement des ingrédients :', error);
      setAdjustedIngredients([]);
    }
  };

  const extractAllergies = (ingredients) => {
    const allAllergies = ingredients.flatMap(ing => ing.ingredient?.allergies || []);
    const uniqueAllergies = [...new Set(allAllergies)];
    setAllergies(uniqueAllergies);
  };

  useEffect(() => {
    const fetchMealKit = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/api/mealKits/${id}`);
        setMealKit(response.data);
        setLoading(false);

        if (response.data?.ingredients) {
          const ingredientsWithNames = await Promise.all(
            response.data.ingredients.map(async (ingredient) => {
              if (!ingredient.ingredient?._id) {
                console.error('ID d\'ingrédient manquant:', ingredient);
                return null;
              }

              const ingredientResponse = await axios.get(`http://localhost:5000/api/ingredients/${ingredient.ingredient._id}`);
              return {
                ...ingredient,
                ingredient: ingredientResponse.data,
              };
            })
          );

          setAdjustedIngredients(ingredientsWithNames.filter(Boolean));
          extractAllergies(ingredientsWithNames);
        } else {
          setAdjustedIngredients([]);
        }
      } catch (error) {
        console.error('Erreur lors de la récupération du kit repas :', error);
        setLoading(false);
      }
    };
    fetchMealKit();
  }, [id]);

  useEffect(() => {
    if (mealKit) {
      adjustIngredients(servings);
    }
  }, [servings, mealKit]);

  const handleServingsChange = (newServings) => {
    setServings(newServings);
  };

  if (loading || !mealKit) {
    return (
      <PageLayout>
        <div 
          className="flex justify-center items-center min-h-[60vh]"
          style={{ backgroundColor: colors.background }}
        >
          <div className="animate-pulse flex flex-col items-center">
            <div 
              className="h-12 w-12 rounded-full mb-4"
              style={{ backgroundColor: colors.primary }}
            ></div>
            <div style={{ color: colors.dark }}>Chargement du kit repas...</div>
          </div>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <div 
        className="container mx-auto px-4 py-8 max-w-6xl"
        style={{ backgroundColor: colors.background }}
      >
       {/* Hero Section */}
<div className="relative z-10 flex flex-col lg:flex-row gap-8 mb-12">
 {/* Image */}
 <div className="lg:w-1/2 rounded-2xl p-6 shadow-lg bg-transparent relative">
  {mealKit.images?.length > 0 && (
    <div className="relative rounded-2xl overflow-hidden shadow-xl aspect-[4/3] transition-all duration-300 hover:shadow-2xl">
      <div className={`absolute inset-0 flex items-center justify-center ${imageLoaded ? 'hidden' : ''}`}>
        <div
          className="h-12 w-12 rounded-full animate-spin border-4 border-t-transparent border-l-transparent"
          style={{ borderColor: colors.primary }}
        ></div>
      </div>
      <img
  src={mealKit.images[0]} // ✅ Utilisation directe de l’URL
  alt={mealKit.name}
  className={`w-full h-full object-cover transition-transform duration-500 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
  onLoad={() => setImageLoaded(true)}
/>

    </div>
    
  )}

  {/* Catégorie en haut à droite */}
  <div
    className="absolute top-3 right-5 px-3 py-1 rounded-full text-lg font-medium shadow-md"
    style={{
      backgroundColor: colors.primary,
      color: 'white',
      zIndex: 10, // Assure que la catégorie soit toujours au-dessus de l'image
    }}
  >
    {mealKit.category}
  </div>
{/* ⭐ Score moyen */}
<div className="flex items-center gap-2 mt-2">
    <span className="text-yellow-400 font-semibold">
      {mealKit.overallSentimentScore.toFixed(1)} / 1.0
      
    </span>
    <div className="flex">
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} className={`text-yellow-400 ${i < Math.round(mealKit.overallSentimentScore * 5) ? "" : "opacity-20"}`}>★</span>
      ))}
    </div>
  </div>

  <div className="text-xs text-gray-400 mt-1">
    {mealKit.positiveReviewCount} positifs, {mealKit.neutralReviewCount} neutres, {mealKit.negativeReviewCount} négatifs
  </div>
  {personalSentiment && personalSentiment.count > 0 && (
  <div className="mt-4">
    <h3 className="text-lg text-white font-semibold">Votre avis moyen :</h3>
    <div className="flex items-center gap-2">
      <span className="text-yellow-400 font-bold">
        {personalSentiment.score.toFixed(2)} / 1.0
      </span>
      <div className="flex">
        {Array.from({ length: 5 }, (_, i) => (
          <span key={i} className={`text-yellow-400 ${i < Math.round(personalSentiment.score * 5) ? "" : "opacity-20"}`}>★</span>
        ))}
      </div>
    </div>
    <p className="text-sm text-gray-400">{personalSentiment.count} avis postés</p>
  </div>
)}
  {/* Repas Name and Description Below Image */}
  <div className="mt-4">
    <h1 className="text-3xl md:text-4xl font-bold text-white">{mealKit.name}</h1>
    <p className="text-white mt-2">{mealKit.description}</p>
  </div>
</div>



          <div className="lg:w-1/2 rounded-2xl p-6 shadow-lg backdrop-blur-md bg-white/5 text-white">
          <div className="flex justify-between mb-6">
    <div className="text-center">
      <div className="text-sm font-medium opacity-100">Temps de préparation</div>
      <div className="text-2xl font-bold">{mealKit.preparationTime} min</div>
    </div>
    <div className="text-center">
      <div className="text-sm font-medium opacity-100">Difficulté</div>
      <div className="text-2xl font-bold">
        {Array.from({ length: mealKit.difficulty }).map((_, i) => (
          <span key={i} className="text-yellow-400">★</span>
        ))}
        {Array.from({ length: 5 - mealKit.difficulty }).map((_, i) => (
          <span key={i} className="opacity-30">★</span>
        ))}
      </div>
    </div>
    <div className="text-center">
      <div className="text-sm font-medium opacity-100">Temps total</div>
      <div className="text-2xl font-bold">{mealKit.preparationTime + mealKit.cookingTime} min</div>
    </div>
  </div>

  {/* Nutrition Info */}
  <div className="rounded-xl p-4 mb-6 bg-transparent">
    <h3 className="text-lg font-semibold mb-3">Valeurs nutritionnelles par portion</h3>
    <div className="grid grid-cols-2 gap-3">
      {[
        { label: 'Calories', value: `${mealKit.nutritionalInfo.calories} kcal`, color: colors.primary, abbr: 'C' },
        { label: 'Protéines', value: `${mealKit.nutritionalInfo.proteins} g`, color: colors.secondary, abbr: 'P' },
        { label: 'Glucides', value: `${mealKit.nutritionalInfo.carbs} g`, color: colors.accent, abbr: 'G' },
        { label: 'Lipides', value: `${mealKit.nutritionalInfo.fats} g`, color: colors.success, abbr: 'L' }
      ].map(({ label, value, color, abbr }) => (
        <div className="flex items-center" key={label}>
          <div className="w-8 h-8 rounded-full flex items-center justify-center mr-3" style={{ backgroundColor: 'transparent' }}>
            <span className="text-xs font-bold" style={{ color }}>{abbr}</span>
          </div>
          <div>
            <div className="text-xs opacity-70">{label}</div>
            <div className="font-bold">{value}</div>
          </div>
        </div>
      ))}
    </div>
  </div>

  {/* Servings Selector */}
  <div className="mb-6">
    <label className="block font-medium mb-2">Nombre de portions</label>
    <div className="flex flex-wrap gap-2">
      {[1, 2, 3, 4, 5, 6].map((num) => (
        <button
          key={num}
          onClick={() => handleServingsChange(num)}
          className={`px-4 py-2 rounded-lg transition-all font-medium ${
            servings === num ? 'text-white shadow-md' : 'hover:bg-white/10'
          }`}
          style={{
            backgroundColor: servings === num ? colors.primary : 'transparent',
            border: `1px solid ${colors.primary}`,
            color: servings === num ? 'white' : 'white'
          }}
        >
          {num}
        </button>
      ))}
    </div>
  </div>

  {/* Price and CTA */}
  <div className="pt-4 border-t border-white/20">
    <div className="flex justify-between items-center mb-4">
      <div>
        <div className="text-sm opacity-100">Prix total</div>
        <div className="text-3xl font-bold">{(mealKit.price * servings).toFixed(2)} €</div>
      </div>
      <button 
        className="font-medium py-3 px-6 rounded-lg shadow-md transition-colors hover:shadow-lg"
        style={{ backgroundColor: colors.primary, color: 'white' }}
      >
        Ajouter au panier
      </button>
    </div>
    <Link 
      to="/kits-repas" 
      className="flex items-center font-medium hover:underline"
      style={{ color: colors.primary }}
    >
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
      </svg>
      Retour aux kits repas
    </Link>
  </div>
</div>

        </div>

        {/* Content Tabs */}
        <div className="mb-8">
        <div className="flex" style={{ borderBottom: `1px solid ${colors.primary}20` }}>
  <button
    onClick={() => setActiveTab('ingredients')}
    className={`px-4 py-3 font-medium text-sm flex items-center ${
      activeTab === 'ingredients'
        ? 'border-b-2'
        : 'hover:opacity-70'
    }`}
    style={{
      color: activeTab === 'ingredients' ? colors.primary : 'white',
      opacity: activeTab === 'ingredients' ? 1 : 0.7,
      borderBottomColor: activeTab === 'ingredients' ? colors.primary : 'transparent',
    }}
  >
    <i className="fas fa-carrot h-5 w-5 mr-2"></i>

    Ingrédients
  </button>
  <button
    onClick={() => setActiveTab('recipe')}
    className={`px-4 py-3 font-medium text-sm flex items-center ${
      activeTab === 'recipe'
        ? 'border-b-2'
        : 'hover:opacity-70'
    }`}
    style={{
      color: activeTab === 'recipe' ? colors.primary : 'white',
      opacity: activeTab === 'recipe' ? 1 : 0.7,
      borderBottomColor: activeTab === 'recipe' ? colors.primary : 'transparent',
    }}
  >
  <i className="fas fa-utensils h-5 w-5 mr-2"></i>

    Recette
  </button>
  {allergies.length > 0 && (
    <button
      onClick={() => setActiveTab('allergies')}
      className={`px-4 py-3 font-medium text-sm flex items-center ${
        activeTab === 'allergies'
          ? 'border-b-2'
          : 'hover:opacity-70'
      }`}
      style={{
        color: activeTab === 'allergies' ? colors.primary : 'white',
        opacity: activeTab === 'allergies' ? 1 : 0.7,
        borderBottomColor: activeTab === 'allergies' ? colors.primary : 'transparent',
      }}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-5 w-5 mr-2"
        viewBox="0 0 20 20"
        fill="currentColor"
      >
        <path
          fillRule="evenodd"
          d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
          clipRule="evenodd"
        />
      </svg>
      Allergènes
    </button>
  )}
</div>

        </div>

        <div 
  className="rounded-xl shadow-md p-6 mb-12 transition-all duration-300 hover:shadow-lg backdrop-blur-md bg-white/5"
>
  {activeTab === 'ingredients' && (
    <div>
      <h2 
        className="text-2xl font-bold mb-6"
        style={{ color: 'white' }}
      >
        Liste des ingrédients
      </h2>
      <div className="grid md:grid-cols-2 gap-6">
        {adjustedIngredients.length > 0 ? (
          adjustedIngredients.map((ingredient, index) => (
            <div 
              key={index} 
              className="flex items-start p-4 rounded-lg transition-all duration-200 hover:shadow-md"
              style={{ backgroundColor: `${colors.primary}10` }}
            >
              <div 
                className="rounded-lg p-3 mr-4 flex-shrink-0"
                style={{ backgroundColor: `${colors.primary}20`, color: colors.primary }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
              </div>
              <div>
                <h3 
                  className="font-medium text-lg"
                  style={{ color: 'white' }}
                >
                  {ingredient.ingredient?.name || 'Nom non disponible'}
                </h3>
                <p 
                  style={{ color: 'white', opacity: 0.8 }}
                >
                  {ingredient.quantity} {ingredient.unit}
                </p>
              </div>
            </div>
          ))
        ) : (
          <div style={{ color: 'white', opacity: 0.7 }}>Aucun ingrédient disponible.</div>
        )}
      </div>
    </div>
  )}

  {activeTab === 'recipe' && (
    <div>
      <h2 
        className="text-2xl font-bold mb-6"
        style={{ color: 'white' }}
      >
        Étapes de préparation
      </h2>
      <div className="space-y-8">
        {mealKit.recipeSteps.map((step, index) => (
          <div key={index} className="flex group">
            <div className="flex-shrink-0 mr-4">
              <div 
                className="flex items-center justify-center w-10 h-10 rounded-full font-bold transition-all duration-300 group-hover:scale-110"
                style={{ 
                  backgroundColor: colors.primary,
                  color: 'white'
                }}
              >
                {index + 1}
              </div>
            </div>
            <div className="pt-1">
              <p 
                className="transition-all duration-300 group-hover:translate-x-1"
                style={{ color: 'white' }}
              >
                {step.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )}

  {activeTab === 'allergies' && allergies.length > 0 && (
    <div>
      <h2 
        className="text-2xl font-bold mb-6"
        style={{ color: 'white' }}
      >
        Allergènes présents
      </h2>
      <div className="flex flex-wrap gap-3">
        {allergies.map((allergy, idx) => (
          <div 
            key={idx} 
            className="px-4 py-2 rounded-full flex items-center shadow-sm"
            style={{ 
              backgroundColor: `${colors.primary}10`,
              border: `1px solid ${colors.primary}`,
              color: colors.primary
            }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            {allergy}
          </div>
        ))}
      </div>
      <div 
        className="mt-6 rounded-lg p-4 flex items-start"
        style={{ 
          backgroundColor: `${colors.warning}10`,
          borderLeft: `4px solid ${colors.warning}`
        }}
      >
        <div className="flex-shrink-0 pt-0.5">
          <svg 
            className="h-5 w-5" 
            xmlns="http://www.w3.org/2000/svg" 
            viewBox="0 0 20 20" 
            fill="currentColor"
            style={{ color: colors.warning }}
          >
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
        </div>
        <div className="ml-3">
          <p 
            className="text-sm"
            style={{ color: 'white' }}
          >
            Ce repas contient des allergènes. Veuillez consulter cette liste avant de commander.
          </p>
        </div>
      </div>
    </div>
  )}
</div>

      </div>
      <div className="flex flex-col gap-6">
        <AddReviewForm mealKitId={id} onReviewAdded={fetchReviews} />

        <h2 className="text-2xl text-white mt-8">Avis des utilisateurs</h2>

      {reviews.length === 0 ? (
        <p className="text-white">Aucun avis pour le moment.</p>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <div key={review._id} className="text-white p-4 rounded-xl shadow-md transition-all duration-300 hover:shadow-lg backdrop-blur-md bg-white/5">
              {/* Review content here */}
              <p>{review.comment}</p>
              <p>Rating: {"⭐".repeat(review.rating)}</p>
              {review.photo && <img src={review.photo} alt="Review" />}
            </div>
          ))}
        </div>
      )}
      </div>
    </PageLayout>
  );
};

export default MealKitDetailsPage;