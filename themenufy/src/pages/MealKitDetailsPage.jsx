import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import PageLayout from '../components/PageLayout';
import AddReviewForm from '../components/AddReviewForm';
import toast from 'react-hot-toast';
import { useCart } from '../context/CartContext';
import { Dialog } from '@headlessui/react';

const MealKitDetailsPage = () => {
  const { id } = useParams();
  const isInitialLoad = useRef(true);
  const [mealKit, setMealKit] = useState(null);
  const [servings, setServings] = useState(1);
  const [adjustedIngredients, setAdjustedIngredients] = useState([]);
  const [allergies, setAllergies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('ingredients');
  const [imageLoaded, setImageLoaded] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState(null);
  const [personalSentiment, setPersonalSentiment] = useState(null);
  const [globalSentiment, setGlobalSentiment] = useState(null);
  const { isPurchased, addToCart } = useCart();
  const [isConfirmationOpen, setIsConfirmationOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);

  // Toast notifications configuration
  const notify = {
    success: (message) => toast.success(message, {
      icon: '👨‍🍳',
      style: {
        background: '#2EC4B6',
        color: '#fff',
      },
    }),
    error: (message) => toast.error(message, {
      icon: '⚠️',
      style: {
        background: '#FF6B6B',
        color: '#fff',
      },
    }),
    loading: (message) => toast.loading(message, {
      style: {
        background: '#292F36',
        color: '#fff',
      },
    }),
    promise: (promise, messages) => toast.promise(promise, messages),
  };

  const fetchReviews = async () => {
    const loadingToast = notify.loading('Chargement des avis...');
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
      toast.dismiss(loadingToast);
    } catch (error) {
      console.error("Erreur lors du chargement des avis :", error);
      toast.dismiss(loadingToast);
      notify.error('Erreur lors du chargement des avis');
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [id]);

  const colors = {
    primary: '#FF6B6B',
    secondary: '#4ECDC4',
    accent: '#FFE66D',
    dark: '#292F36',
    light: '#F7FFF7',
    background: 'transparent',
    warning: '#FF9F1C',
    success: '#2EC4B6'
  };

  const adjustIngredients = async (newServings) => {
    try {
      const response = await axios.put(`http://localhost:5000/api/mealKits/${id}/adjust/${newServings}`);
      setMealKit(response.data);
  
      if (response.data?.ingredients) {
        const ingredientsWithNames = await Promise.all(
          response.data.ingredients.map(async (ingredient) => {
            if (!ingredient.ingredient) {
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
      }
    } catch (error) {
      console.error('Erreur lors de l\'ajustement des ingrédients :', error);
      notify.error('Erreur lors de l\'ajustement des portions');
      setAdjustedIngredients([]);
    }
  };

  const handleConfirmAction = () => {
    if (pendingAction) {
      pendingAction();
    }
    setIsConfirmationOpen(false);
  };

  const extractAllergies = (ingredients) => {
    const allAllergies = ingredients.flatMap(ing => ing.ingredient?.allergies || []);
    const uniqueAllergies = [...new Set(allAllergies)];
    setAllergies(uniqueAllergies);
  };

  useEffect(() => {
    const fetchMealKit = async () => {
      const loadingToast = notify.loading('Chargement du kit repas...');
      try {
        const response = await axios.get(`http://localhost:5000/api/mealKits/${id}`);
        setMealKit(response.data);
        setLoading(false);

        if (response.data?.ingredients) {
          const ingredientsWithNames = await Promise.all(
            response.data.ingredients.map(async (ingredient) => {
              if (!ingredient.ingredient?._id) {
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
        }
        toast.dismiss(loadingToast);
      } catch (error) {
        console.error('Erreur lors de la récupération du kit repas :', error);
        toast.dismiss(loadingToast);
        notify.error('Erreur lors du chargement du kit repas');
        setLoading(false);
      }
    };
    fetchMealKit();
  }, [id]);

  useEffect(() => {
    if (mealKit) {
      if (isInitialLoad.current) {
        isInitialLoad.current = false;
      } else {
        adjustIngredients(servings);
      }
    }
  }, [servings, mealKit]);

  const handleServingsChange = (newServings) => {
    setServings(newServings);
  };

  const handleAddToCart = () => {
    notify.promise(
      new Promise((resolve) => {
        addToCart(mealKit, servings);
        setTimeout(() => resolve(), 1000);
      }),
      {
        loading: 'Ajout au panier...',
        success: `${servings} portion(s) de ${mealKit.name} ajoutée(s) au panier`,
        error: 'Erreur lors de l\'ajout au panier',
      }
    );
  };

  const handleBuyWithConfirmation = (action) => {
    setPendingAction(() => action);
    setIsConfirmationOpen(true);
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  if (loading || !mealKit) {
    return (
      <PageLayout>
        <div className="flex justify-center items-center min-h-[60vh]" style={{ backgroundColor: colors.background }}>
          <div className="animate-pulse flex flex-col items-center">
            <div className="h-12 w-12 rounded-full mb-4" style={{ backgroundColor: colors.primary }}></div>
            <div style={{ color: colors.dark }}>Chargement du kit repas...</div>
          </div>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <div className="container mx-auto px-4 py-8 max-w-6xl" style={{ backgroundColor: colors.background }}>
        <div className="relative z-10 flex flex-col lg:flex-row gap-8 mb-12">
          <div className="lg:w-1/2 rounded-2xl p-6 shadow-lg bg-transparent relative">
            {mealKit.images?.length > 0 && (
              <div className="relative rounded-2xl overflow-hidden shadow-xl aspect-[4/3] transition-all duration-300 hover:shadow-2xl">
                <div className={`absolute inset-0 flex items-center justify-center ${imageLoaded ? 'hidden' : ''}`}>
                  <div className="h-12 w-12 rounded-full animate-spin border-4 border-t-transparent border-l-transparent" style={{ borderColor: colors.primary }}></div>
                </div>
                <img
                  src={mealKit.images[0]}
                  alt={mealKit.name}
                  className={`w-full h-full object-cover transition-transform duration-500 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
                  onLoad={() => setImageLoaded(true)}
                  onError={() => notify.error('Erreur de chargement de l\'image')}
                />
              </div>
            )}
            
            <div
              className="absolute top-3 right-5 px-3 py-1 rounded-full text-lg font-medium shadow-md"
              style={{
                backgroundColor: colors.primary,
                color: 'white',
                zIndex: 10,
              }}
            >
              {mealKit.category}
            </div>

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

            <div className="pt-4 border-t border-white/20">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <div className="text-sm opacity-100">Prix total</div>
                  <div className="text-3xl font-bold">{(mealKit.price * servings).toFixed(2)} €</div>
                </div>
                {isPurchased(id) ? (
                  <div className="px-4 py-3 rounded-lg text-center" style={{ 
                    backgroundColor: colors.success + '20',
                    border: `1px solid ${colors.success}`,
                    color: colors.success
                  }}>
                    ✓ Déjà acheté
                  </div>
                ) : (
                  <button 
                    className="font-medium py-3 px-6 rounded-lg shadow-md transition-colors hover:shadow-lg"
                    style={{ backgroundColor: colors.primary, color: 'white' }}
                    onClick={handleAddToCart}
                  >
                    Ajouter au panier
                  </button>
                )}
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

        <div className="mb-8">
          <div className="flex" style={{ borderBottom: `1px solid ${colors.primary}20` }}>
            <button
              onClick={() => handleTabChange('ingredients')}
              className={`px-4 py-3 font-medium text-sm flex items-center ${
                activeTab === 'ingredients' ? 'border-b-2' : 'hover:opacity-70'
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
              onClick={() => handleTabChange('recipe')}
              className={`px-4 py-3 font-medium text-sm flex items-center ${
                activeTab === 'recipe' ? 'border-b-2' : 'hover:opacity-70'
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
                onClick={() => handleTabChange('allergies')}
                className={`px-4 py-3 font-medium text-sm flex items-center ${
                  activeTab === 'allergies' ? 'border-b-2' : 'hover:opacity-70'
                }`}
                style={{
                  color: activeTab === 'allergies' ? colors.primary : 'white',
                  opacity: activeTab === 'allergies' ? 1 : 0.7,
                  borderBottomColor: activeTab === 'allergies' ? colors.primary : 'transparent',
                }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                Allergènes
              </button>
            )}
          </div>
        </div>

        <div className="rounded-xl shadow-md p-6 mb-12 transition-all duration-300 hover:shadow-lg backdrop-blur-md bg-white/5">
          {activeTab === 'ingredients' && (
            <div>
              <h2 className="text-2xl font-bold mb-6" style={{ color: 'white' }}>
                Liste des ingrédients
              </h2>
              
              <div className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 p-4 rounded-lg mb-6 border border-white/10">
                <div className="flex items-center">
                  <svg className="w-8 h-8 mr-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd"/>
                  </svg>
                  <div>
                    <h3 className="font-bold">Kit complet prêt à cuisiner</h3>
                    <p className="text-sm opacity-80">Tous les ingrédients mesurés et préparés pour vous gagner du temps</p>
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {adjustedIngredients.length > 0 ? (
                  adjustedIngredients.slice(0, 4).map((ingredient, index) => (
                    <div 
                      key={index} 
                      className="flex items-start p-4 rounded-lg transition-all duration-200 hover:shadow-md"
                      style={{ backgroundColor: `${colors.primary}10` }}
                    >
                      <div className="w-16 h-16 rounded-lg overflow-hidden mr-4 flex-shrink-0">
                        {ingredient.ingredient?.image ? (
                          <img 
                            src={ingredient.ingredient.image} 
                            alt={ingredient.ingredient.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.src = 'https://via.placeholder.com/100';
                            }}
                          />
                        ) : (
                          <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                            <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                          </div>
                        )}
                      </div>
                      <div>
                        <h3 className="font-medium text-lg" style={{ color: 'white' }}>
                          {ingredient.ingredient?.name || 'Nom non disponible'}
                        </h3>
                        <p style={{ color: 'white', opacity: 0.8 }}>
                          {ingredient.quantity} {ingredient.unit}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div style={{ color: 'white', opacity: 0.7 }}>Aucun ingrédient disponible.</div>
                )}
                
                {adjustedIngredients.length > 4 && (
                  <div className="col-span-2 bg-white/5 p-6 rounded-lg border border-dashed border-white/20 text-center">
                    {isPurchased(id) ? (
                      adjustedIngredients.slice(4).map((ingredient, index) => (
                        <div 
                          key={index + 4} 
                          className="flex items-start p-4 rounded-lg transition-all duration-200 hover:shadow-md mb-4"
                          style={{ backgroundColor: `${colors.primary}10` }}
                        >
                          <div className="w-16 h-16 rounded-lg overflow-hidden mr-4 flex-shrink-0">
                            {ingredient.ingredient?.image ? (
                              <img 
                                src={ingredient.ingredient.image} 
                                alt={ingredient.ingredient.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                                <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                              </div>
                            )}
                          </div>
                          <div>
                            <h3 className="font-medium text-lg" style={{ color: 'white' }}>
                              {ingredient.ingredient?.name || 'Nom non disponible'}
                            </h3>
                            <p style={{ color: 'white', opacity: 0.8 }}>
                              {ingredient.quantity} {ingredient.unit}
                            </p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <>
                        <h3 className="text-lg font-bold mb-2">+ {adjustedIngredients.length - 4} ingrédients supplémentaires</h3>
                        <p className="mb-4 opacity-80">Débloquez tous les ingrédients en achetant le kit</p>
                        <button 
                          className="font-medium py-2 px-6 rounded-lg transition-colors"
                          style={{ backgroundColor: colors.primary, color: 'white' }}
                          onClick={() => handleBuyWithConfirmation(handleAddToCart)}
                        >
                          Acheter maintenant
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'recipe' && (
            <div>
              <h2 className="text-2xl font-bold mb-6" style={{ color: 'white' }}>
                Étapes de préparation
              </h2>
              
              {isPurchased(id) ? (
                <div className="space-y-8">
                  {mealKit.recipeSteps.map((step, index) => (
                    <div key={index} className="flex group mb-6">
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
                      
                      <div className="flex-1 pt-1">
                        <p 
                          className="transition-all duration-300 group-hover:translate-x-1 mb-2" 
                          style={{ color: 'white' }}
                        >
                          {step.description}
                        </p>
                        
                        {step.tips && (
                          <p className="text-sm mb-3" style={{ color: colors.accent }}>
                            <span className="font-medium">Astuce :</span> {step.tips}
                          </p>
                        )}
                        
                        {step.images && step.images.length > 0 && (
                          <div className="flex flex-wrap gap-2 mt-2">
                            {step.images.map((img, imgIndex) => (
                              <div 
                                key={imgIndex} 
                                className="relative rounded-lg overflow-hidden w-20 h-20 transition-transform duration-200 hover:scale-105"
                              >
                                <img
                                  src={img}
                                  alt={`Étape ${step.step}-${imgIndex + 1}`}
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    e.target.src = 'https://via.placeholder.com/100?text=Image+manquante';
                                  }}
                                />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <>
                  <div className="relative overflow-hidden rounded-xl mb-8" style={{ backgroundColor: `${colors.dark}60` }}>
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                      <div className="text-center p-6">
                        <svg className="w-12 h-12 mx-auto mb-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                        </svg>
                        <h3 className="text-xl font-bold mb-2">Découvrez la recette complète</h3>
                        <p className="mb-4">Accédez aux instructions détaillées avec l'achat du kit</p>
                        <button 
                          className="inline-flex items-center px-4 py-2 rounded-lg font-medium"
                          style={{ backgroundColor: colors.primary, color: 'white' }}
                          onClick={() => handleBuyWithConfirmation(handleAddToCart)}
                        >
                          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/>
                          </svg>
                          Acheter pour voir la recette
                        </button>
                      </div>
                    </div>
                    <div className="aspect-video bg-gray-800 flex items-center justify-center">
                      <svg className="w-20 h-20 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/>
                      </svg>
                    </div>
                  </div>

                  <div className="space-y-8">
                    {mealKit.recipeSteps.slice(0, 2).map((step, index) => (
                      <div key={index} className="flex group mb-6">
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
                        
                        <div className="flex-1 pt-1">
                          <p 
                            className="transition-all duration-300 group-hover:translate-x-1 mb-2" 
                            style={{ color: 'white' }}
                          >
                            {step.description}
                          </p>
                          
                          {step.tips && (
                            <p className="text-sm mb-3" style={{ color: colors.accent }}>
                              <span className="font-medium">Astuce :</span> {step.tips}
                            </p>
                          )}
                          
                          {step.images && step.images.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-2">
                              {step.images.map((img, imgIndex) => (
                                <div 
                                  key={imgIndex} 
                                  className="relative rounded-lg overflow-hidden w-20 h-20 transition-transform duration-200 hover:scale-105"
                                >
                                  <img
                                    src={img}
                                    alt={`Étape ${step.step}-${imgIndex + 1}`}
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                      e.target.src = 'https://via.placeholder.com/100?text=Image+manquante';
                                    }}
                                  />
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                    
                    <div className="bg-white/5 p-6 rounded-lg text-center border border-dashed border-white/20">
                      <svg className="w-10 h-10 mx-auto text-yellow-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z"/>
                      </svg>
                      <h3 className="text-lg font-bold mb-2">+ {mealKit.recipeSteps.length - 2} étapes supplémentaires</h3>
                      <p className="mb-4 opacity-80">Débloquez toutes les instructions en achetant le kit</p>
                      <button 
                        className="font-medium py-2 px-6 rounded-lg transition-colors"
                        style={{ backgroundColor: colors.primary, color: 'white' }}
                        onClick={() => handleBuyWithConfirmation(handleAddToCart)}
                      >
                        Acheter maintenant
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {activeTab === 'allergies' && allergies.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold mb-6" style={{ color: 'white' }}>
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
                  <p className="text-sm" style={{ color: 'white' }}>
                    Ce repas contient des allergènes. Veuillez consulter cette liste avant de commander.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-8">
          <div className="relative group">
            <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-amber-400/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-sm"></div>
            
            <div className="relative bg-white/5 rounded-2xl overflow-hidden border border-white/10 backdrop-blur-lg transition-all duration-300 hover:border-white/20">
              <div className="p-6 pb-0 flex items-start gap-4">
                <div className="flex-shrink-0 mt-1">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-amber-400/20 to-rose-500/20 flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-amber-400">
                      <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2z"></path>
                    </svg>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-xl font-semibold text-white mb-1">Votre opinion compte</h3>
                  <p className="text-white/70 text-sm">
                    Aidez la communauté en partageant votre expérience
                  </p>
                </div>
              </div>

              <div className="p-6 pt-4">
                <div className="space-y-4">
                  <div className="flex justify-center gap-1 pb-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button 
                        key={star}
                        className="text-2xl transition-transform duration-100 hover:scale-125"
                        aria-hidden="true"
                      >
                        <span className="text-white/20">★</span>
                      </button>
                    ))}
                  </div>

                  <AddReviewForm 
                    mealKitId={id} 
                    onReviewAdded={() => {
                      fetchReviews();
                      notify.success('Votre avis a été enregistré !');
                    }}
                    onError={() => notify.error('Erreur lors de l\'envoi de votre avis')}
                    className="space-y-4"
                  />
                </div>
              </div>

              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-400/0 via-amber-400/40 to-amber-400/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            </div>
          </div>

          <div>
            <h2 className="text-2xl text-white mb-6">Avis des utilisateurs</h2>

            {reviews.length === 0 ? (
              <div className="text-center py-6 bg-white/5 rounded-xl">
                <p className="text-white/80">Aucun avis pour le moment.</p>
                <p className="text-white/60 text-sm mt-1">Soyez le premier à noter ce produit</p>
              </div>
            ) : (
              <div className="space-y-5">
                {reviews.map((review) => (
                  <div 
                    key={review._id} 
                    className="text-white p-5 rounded-xl transition-all duration-300 hover:bg-white/10 bg-white/5 border border-white/10"
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                        <span className="text-sm">{review.userName?.charAt(0) || 'A'}</span>
                      </div>
                      <div>
                        <p className="font-medium">{review.userName || 'Anonyme'}</p>
                        <p className="text-white/60 text-sm">
                          {new Date(review.createdAt).toLocaleDateString('fr-FR')}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex gap-1 text-yellow-400 mb-3">
                      {"⭐".repeat(review.rating)}
                    </div>
                    
                    <p className="mb-4">{review.comment}</p>
                    
                    {review.photo && (
                      <img 
                        src={review.photo} 
                        alt="Review" 
                        className="max-w-full h-auto max-h-60 rounded-lg object-cover mt-2"
                      />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      <Dialog
        open={isConfirmationOpen}
        onClose={() => setIsConfirmationOpen(false)}
        className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto"
      >
        <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
        
        <div className="relative bg-white rounded-lg max-w-md mx-auto p-6 z-50" style={{ backgroundColor: colors.light }}>
          <Dialog.Title className="text-lg font-bold mb-4" style={{ color: colors.dark }}>
            Confirmer l'achat
          </Dialog.Title>
          
          <Dialog.Description className="mb-4">
            Êtes-vous sûr de vouloir ajouter {servings} portion(s) de "{mealKit?.name}" à votre panier ?
          </Dialog.Description>
          
          <div className="flex justify-end space-x-3">
            <button
              onClick={() => setIsConfirmationOpen(false)}
              className="px-4 py-2 rounded-lg border border-gray-300"
              style={{ color: colors.dark }}
            >
              Annuler
            </button>
            <button
              onClick={handleConfirmAction}
              className="px-4 py-2 rounded-lg text-white"
              style={{ backgroundColor: colors.primary }}
            >
              Confirmer
            </button>
          </div>
        </div>
      </Dialog>
    </PageLayout>
  );
};

export default MealKitDetailsPage;