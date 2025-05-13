import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import PageLayout from '../components/PageLayout';



const MealKitCreatePage = () => {
    // Color palette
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
    const [user, setUser] = useState(null);
    const [error, setError] = useState("");
    useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) throw new Error("No authentication token found!");
  
        const response = await fetch("http://localhost:5000/api/users/profile", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
  
        if (!response.ok) throw new Error("Failed to fetch profile data");
  
        const data = await response.json();
        setUser(data);
        setBioText(data.bio || "");
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };       fetchProfile();
  }, []);

    const [categoryExists, setCategoryExists] = useState(false);
    const [customCategory, setCustomCategory] = useState('');
    const [filteredCategories, setFilteredCategories] = useState([]);
    
    const [mealKitData, setMealKitData] = useState({
        name: '',
        description: '',
        price: '',
        baseServings: 2,
        ingredients: [],
        category: '',
        difficulty: '',
        preparationTime: '',
        cookingTime: '',
        recipeSteps: [],
        images: [],
        creator: '',
        nutritionalInfo: {
            calories: '',
            proteins: '',
            carbs: '',
            fats: ''
        }
    });

    const [ingredients, setIngredients] = useState([]);
    const [selectedIngredients, setSelectedIngredients] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(false);
    const [activeSection, setActiveSection] = useState('basic');
    const [categories, setCategories] = useState([]);
    const handleRemoveImage = (indexToRemove) => {
        setMealKitData(prev => ({
          ...prev,
          images: prev.images.filter((_, index) => index !== indexToRemove)
        }));
      };
      
    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const response = await axios.get('http://localhost:5000/api/mealKits/categories');
                setCategories(response.data);  // Stocke les catégories dans l'état
            } catch (error) {
                console.error('Erreur lors de la récupération des catégories:', error);
            }
        };
    
        fetchCategories();
    }, []);
    
    

    useEffect(() => {
        const fetchIngredients = async () => {
            try {
                const response = await axios.get('http://localhost:5000/api/ingredients');
                setIngredients(response.data);
            } catch (error) {
                console.error('Erreur lors de la récupération des ingrédients :', error);
            }
        };

        fetchIngredients();
    }, []);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        
        if (name in mealKitData.nutritionalInfo) {
            setMealKitData(prev => ({
                ...prev,
                nutritionalInfo: {
                    ...prev.nutritionalInfo,
                    [name]: value,
                },
            }));
        } else {
            setMealKitData(prev => ({
                ...prev,
                [name]: value,
            }));
        }
    };
    
    const handleIngredientChange = (e, ingredientId) => {
      const { name, value } = e.target;
      setSelectedIngredients(prev =>
        prev.map(ingredient =>
          ingredient.ingredient._id === ingredientId
            ? { ...ingredient, [name]: value }
            : ingredient
        )
      );
    };
    

    const handleAddIngredient = (ingredientId) => {
      const ingredient = ingredients.find(i => i._id === ingredientId);
      if (ingredient && !selectedIngredients.some(sel => sel.ingredient._id === ingredientId)) {
          setSelectedIngredients(prev => [
              ...prev,
              { 
                  ingredient: ingredient, 
                  quantity: 1, 
                  unit: ingredient.unit || 'g' // Utilise l'unité de base de l'ingrédient ou 'g' par défaut
              },
          ]);
      }
  };
    
    const handleRemoveIngredient = (ingredientId) => {
    setSelectedIngredients(prev =>
        prev.filter(ingredient => ingredient.ingredient._id !== ingredientId)
    );
};

    const handleRecipeStepChange = (e, index) => {
        const { name, value } = e.target;
        const updatedSteps = [...mealKitData.recipeSteps];
        updatedSteps[index] = {
            ...updatedSteps[index],
            [name]: value,
        };
        setMealKitData(prev => ({
            ...prev,
            recipeSteps: updatedSteps,
        }));
    };

    const handleAddStep = () => {
      setMealKitData(prev => ({
        ...prev,
        recipeSteps: [
          ...prev.recipeSteps,
          { 
            description: '', 
            tips: '', 
            step: prev.recipeSteps.length + 1,
            images: [] 
          },
        ],
      }));
    };

    const handleRemoveStep = (index) => {
        const updatedSteps = mealKitData.recipeSteps.filter((_, i) => i !== index);
        setMealKitData(prev => ({
            ...prev,
            recipeSteps: updatedSteps,
        }));
    };

    const handleSubmit = async (e) => {
      e.preventDefault();
      setLoading(true);
    
      try {
        const token = localStorage.getItem("token"); // 👈 Get token from localStorage
    
        const response = await axios.post(
          'http://localhost:5000/api/mealKits',
          {
            ...mealKitData,
            ingredients: selectedIngredients.map((ingredient) => ({
              ingredient: ingredient.ingredient._id,
              quantity: Number(ingredient.quantity),
              unit: ingredient.unit,
            })),
          },
          {
            headers: {
              Authorization: `Bearer ${token}`, // 👈 Add token to headers
            },
          }
        );
    
        alert("Kit repas créé avec succès");
        console.log(response.data);
      } catch (error) {
        console.error(
          "Erreur lors de la création du kit repas :",
          error.response ? error.response.data : error
        );
        alert("Erreur lors de la création du kit repas");
      } finally {
        setLoading(false);
      }
    };
    
    
    const filteredIngredients = ingredients.filter(ingredient =>
        ingredient.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const formData = new FormData();
            formData.append('file', file); // Changer 'image' en 'file'
            formData.append('type', 'cover'); // Assurez-vous que le type correspond au champ attendu (ici 'cover' ou 'profile')
    
            // Envoi de l'image au backend
            axios.post('http://localhost:5000/api/upload/image', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data', // Assure-toi que le type du contenu est multipart/form-data
                    'Authorization': `Bearer ${localStorage.getItem('token')}` // Passe le token dans les headers pour authentifier l'utilisateur
                }
            })
            .then(response => {
                console.log('Image téléchargée avec succès', response.data);
                // Ajoute l'URL de l'image dans les images du kit repas
                setMealKitData(prev => ({
                    ...prev,
                    images: [...prev.images, response.data.url] // L'URL de l'image renvoyée
                }));
            })
            .catch(error => {
                console.error('Upload failed:', error);
                alert('Erreur lors du téléchargement de l\'image');
            });
        }
    };
    const completion = {
      basic: {
        completed: [mealKitData.name, mealKitData.description, mealKitData.images.length > 0].filter(Boolean).length,
        total: 3,
        weight: 25
      },
      ingredients: {
        completed: selectedIngredients.length > 0 ? 1 : 0,
        total: 1,
        weight: 25
      },
      recipe: {
        completed: mealKitData.recipeSteps.length > 0 && 
                   mealKitData.recipeSteps.every(step => step.description) ? 1 : 0,
        total: 1,
        weight: 25
      },
      nutrition: {
        completed: [
          mealKitData.nutritionalInfo.calories,
          mealKitData.nutritionalInfo.proteins,
          mealKitData.nutritionalInfo.carbs,
          mealKitData.nutritionalInfo.fats
        ].filter(Boolean).length,
        total: 4,
        weight: 25
      }
    };    
    const totalCompletion = Math.min(
      Object.values(completion).reduce((sum, section) => {
        return sum + (section.completed / section.total) * section.weight;
      }, 0),
      100
    );
    
    const handleStepImageChange = async (e, stepIndex) => {
      const file = e.target.files[0];
      if (!file) return;
    
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', 'cover');
    
      try {
        const response = await axios.post('http://localhost:5000/api/upload/image', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
    
        const updatedSteps = [...mealKitData.recipeSteps];
        if (!updatedSteps[stepIndex].images) {
          updatedSteps[stepIndex].images = [];
        }
        updatedSteps[stepIndex].images.push(response.data.url);
    
        setMealKitData(prev => ({
          ...prev,
          recipeSteps: updatedSteps
        }));
      } catch (error) {
        console.error('Upload failed:', error);
        alert('Erreur lors du téléchargement de l\'image');
      }
    };
    const handleRemoveStepImage = (stepIndex, imageIndex) => {
      const updatedSteps = [...mealKitData.recipeSteps];
      updatedSteps[stepIndex].images = updatedSteps[stepIndex].images.filter((_, idx) => idx !== imageIndex);
      
      setMealKitData(prev => ({
        ...prev,
        recipeSteps: updatedSteps
      }));
    };
    
    return (
        <PageLayout>
        <div 
          className="p-4 md:p-8 min-h-screen"
          style={{ backgroundColor: colors.background }}
        >
          {/* Animated Header */}
          <div className="text-center mb-8">
            <motion.h1 
              className="text-3xl md:text-4xl font-bold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-[#FA8072] to-[#FFA07A]"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              Créer un Kit Repas
            </motion.h1>
            <motion.p 
              className="text-gray-400"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              Remplissez les informations pour créer votre kit repas personnalisé
            </motion.p>
          </div>
          
          {/* Animated Navigation Tabs */}
          <motion.div 
            className="flex mb-6 overflow-x-auto pb-2 scrollbar-hide"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <div className="flex space-x-1 rounded-full bg-white/10 p-1 backdrop-blur-md">
              {['basic', 'ingredients', 'recipe', 'nutrition'].map((section) => {
                const sectionNames = {
                  'basic': 'Infos',
                  'ingredients': 'Ingrédients',
                  'recipe': 'Recette',
                  'nutrition': 'Nutrition'
                };
                
                return (
                  <button
                    key={section}
                    onClick={() => setActiveSection(section)}
                    className={`relative px-4 py-2 text-sm font-medium rounded-full transition-all duration-300 ${
                      activeSection === section 
                        ? 'text-white' 
                        : 'text-gray-300 hover:text-white'
                    }`}
                  >
                    {activeSection === section && (
                      <motion.span 
                        layoutId="activeTab"
                        className="absolute inset-0 bg-white/20 rounded-full"
                        initial={false}
                        transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                      />
                    )}
                    <span className="relative z-10 flex items-center">
                      {section === 'basic' && (
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      )}
                      {section === 'ingredients' && (
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                      )}
                      {section === 'recipe' && (
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                        </svg>
                      )}
                      {section === 'nutrition' && (
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                        </svg>
                      )}
                      {sectionNames[section]}
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>
      
          <form onSubmit={handleSubmit} className="space-y-8">
          <div className="mb-6">
  <div className="flex justify-between text-xs text-white/60 mb-1">
    <span>Progression</span>
    <span>{Math.round(totalCompletion)}%</span>
  </div>
  <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
    <div 
      className="bg-gradient-to-r from-[#FA8072] to-[#FFA07A] h-2 rounded-full transition-all duration-300 ease-out" 
      style={{ 
        width: `${totalCompletion}%`,
        maxWidth: '100%'
      }}
    ></div>
  </div>
  <div className="grid grid-cols-4 gap-2 mt-2 text-xs text-white/60">
    <span className={`text-center ${completion.basic.completed === completion.basic.total ? 'text-[#FA8072]' : ''}`}>
      Infos {completion.basic.completed}/{completion.basic.total}
    </span>
    <span className={`text-center ${completion.ingredients.completed ? 'text-[#FA8072]' : ''}`}>
      Ingrédients
    </span>
    <span className={`text-center ${completion.recipe.completed ? 'text-[#FA8072]' : ''}`}>
      Recette
    </span>
    <span className={`text-center ${completion.nutrition.completed === completion.nutrition.total ? 'text-[#FA8072]' : ''}`}>
      Nutrition {completion.nutrition.completed}/{completion.nutrition.total}
    </span>
  </div>
</div>
<span 
  className={`text-center ${completion.basic.completed === completion.basic.total ? 'text-[#FA8072]' : ''}`}
  title={completion.basic.completed < completion.basic.total ? 
    `Manque: ${[
      !mealKitData.name && "nom",
      !mealKitData.description && "description", 
      mealKitData.images.length === 0 && "image"
    ].filter(Boolean).join(', ')}` : undefined}
>
</span>
            {/* Basic Information Section */}
            {activeSection === 'basic' && (
              <motion.div 
                className="grid md:grid-cols-2 gap-6 p-6 rounded-2xl bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-lg border border-white/10"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
              >
                {/* Name Field */}
                <div className="space-y-2">
                  
                  <label htmlFor="name" className="block text-sm font-medium text-white/80 flex items-center">
                    <svg className="w-4 h-4 mr-2 text-[#FA8072]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    Nom du Kit Repas
                  </label>
                  
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={mealKitData.name }
                    onChange={handleInputChange}
                    className="w-full p-3 rounded-xl bg-white/10 text-white border border-white/20 placeholder-white/50 focus:ring-2 focus:ring-[#FA8072]/50 focus:outline-none transition-all hover:border-white/40"
                    placeholder="Nom du Kit"
                    required
                  />
                  <label className="block text-white">Catégorie santé</label>
<select
  value={mealKitData.tags}
  onChange={(e) => setMealKitData({ ...mealKitData, tags: [e.target.value] })}
  className="w-full bg-blue-50/30 text-white p-2 rounded border border-white/20 focus:outline-none focus:ring-1 focus:ring-blue-200
             [&>option]:bg-gray-100 [&>option]:text-gray-800 [&>option]:hover:bg-blue-100"
>
  <option value="">-- Choisir --</option>
  <option value="athlete">Athlète</option>
  <option value="diabetic">Diabétique</option>
  <option value="allergic">Allergique</option>
</select>

                </div>
                {/*<div className='hidden'>{mealKitData.creator= user._id}</div>*/  }
                {/* Image Upload */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-white/80 flex items-center">
                    <svg className="w-4 h-4 mr-2 text-[#FA8072]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    Image du kit repas
                  </label>
                  
                  <motion.div 
                    className="relative mt-2"
                    whileHover={{ scale: 1.01 }}
                  >
                    <label className="flex flex-col items-center justify-center p-6 rounded-xl border-2 border-dashed border-white/30 hover:border-[#FA8072]/50 bg-white/5 cursor-pointer transition-all">
                      <svg className="w-10 h-10 text-[#FA8072]/60 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                      <span className="text-sm text-white/60">Glissez-déposez ou cliquez pour télécharger</span>
                      <span className="text-xs text-white/40 mt-1">Formats: JPG, PNG (max 5MB)</span>
                      <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                    </label>
                  </motion.div>
                  
                  {mealKitData.images.length > 0 && (
                    <motion.div 
                      className="mt-4 space-y-2"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      transition={{ duration: 0.3 }}
                    >
                      <h3 className="text-white/80 font-medium text-sm flex items-center">
                        <svg className="w-4 h-4 mr-2 text-[#FA8072]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                        </svg>
                        Images téléchargées
                      </h3>
                      <div className="flex flex-wrap gap-3">
                        {mealKitData.images.map((image, index) => (
                          <motion.div 
                            key={index} 
                            className="relative group"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: index * 0.1 }}
                          >
                            <img
                              src={image}
                              alt={`Kit repas image ${index + 1}`}
                              className="w-20 h-20 object-cover rounded-lg border border-white/20 group-hover:border-[#FA8072]/50 transition-all"
                            />
                            <motion.button 
                              className="absolute -top-2 -right-2 bg-[#FA8072] text-white rounded-full w-5 h-5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all shadow-lg"
                              whileHover={{ scale: 1.1 }}
                              onClick={() => handleRemoveImage(index)}
                            >
                              ×
                            </motion.button>
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </div>
      
                {/* Description */}
                <div className="space-y-2 md:col-span-2">
                  
                  <label htmlFor="description" className="block text-sm font-medium text-white/80 flex items-center">
                    <svg className="w-4 h-4 mr-2 text-[#FA8072]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                    </svg>
                    Description
                  </label>
                  <textarea
                    id="descriptiFon"
                    name="description"
                    value={mealKitData.description}
                    onChange={handleInputChange}
                    rows="4"
                    className="w-full p-3 rounded-xl bg-white/10 text-white border border-white/20 placeholder-white/50 focus:ring-2 focus:ring-[#FA8072]/50 focus:outline-none transition-all hover:border-white/40"
                    placeholder="Décris ton kit..."
                    required
                  />
                </div>
      
                {/* Category */}
                <div className="space-y-2 relative">
                  <label className="block text-sm font-medium text-white/80 flex items-center">
                    <svg className="w-4 h-4 mr-2 text-[#FA8072]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                    </svg>
                    Catégorie
                  </label>
                  <input
                    type="text"
                    placeholder="Entrer une catégorie"
                    value={customCategory}
                    onChange={(e) => {
                      const input = e.target.value;
                      setCustomCategory(input);
                      const match = categories.find(cat => cat.toLowerCase() === input.toLowerCase());
                      const suggestions = categories.filter(cat =>
                        cat.toLowerCase().startsWith(input.toLowerCase())
                      );
                      setFilteredCategories(suggestions);
                      if (match) {
                        setMealKitData(prev => ({ ...prev, category: match }));
                        setCategoryExists(true);
                      } else {
                        setMealKitData(prev => ({ ...prev, category: input }));
                        setCategoryExists(false);
                      }
                    }}
                    className="w-full p-3 rounded-xl bg-white/10 text-white border border-white/20 placeholder-white/50 focus:ring-2 focus:ring-[#FA8072]/50 focus:outline-none transition-all hover:border-white/40"
                  />
                  {customCategory.length > 0 && filteredCategories.length > 0 && (
                    <motion.ul 
                      className="absolute z-10 bg-white/10 backdrop-blur-md border border-white/20 w-full mt-1 rounded-lg shadow-xl overflow-hidden"
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                    >
                      {filteredCategories.map((cat, idx) => (
                        <motion.li
                          key={idx}
                          className="p-3 hover:bg-white/20 cursor-pointer transition-colors text-white border-b border-white/10 last:border-b-0"
                          onClick={() => {
                            setCustomCategory(cat);
                            setMealKitData(prev => ({ ...prev, category: cat }));
                            setFilteredCategories([]);
                            setCategoryExists(true);
                          }}
                          whileHover={{ x: 5 }}
                        >
                          {cat}
                        </motion.li>
                      ))}
                    </motion.ul>
                  )}
                  {categoryExists && (
                    <motion.p 
                      className="text-xs text-emerald-300 mt-1 flex items-center"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      Catégorie existante détectée
                    </motion.p>
                  )}
                </div>
      
                {/* Difficulty */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-white/80 flex items-center">
                    <svg className="w-4 h-4 mr-2 text-[#FA8072]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                    Difficulté (1-5)
                  </label>
                  <div className="flex items-center space-x-3">
                    {[1, 2, 3, 4, 5].map((level) => (
                      <motion.button
                        key={level}
                        type="button"
                        onClick={() => setMealKitData(prev => ({
                          ...prev,
                          difficulty: level
                        }))}
                        className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                          mealKitData.difficulty === level
                            ? 'bg-[#FA8072] text-white shadow-lg shadow-[#FA8072]/30'
                            : 'bg-white/10 text-white hover:bg-white/20'
                        }`}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                      >
                        {level}
                      </motion.button>
                    ))}
                  </div>
                  <div className="flex justify-between text-xs text-white/60 mt-1">
                    <span>Facile</span>
                    <span>Difficile</span>
                  </div>
                </div>
      
                {/* Preparation Time */}
                <div className="space-y-2">
                  <label htmlFor="preparationTime" className="block text-sm font-medium text-white/80 flex items-center">
                    <svg className="w-4 h-4 mr-2 text-[#FA8072]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Temps de préparation (min)
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      id="preparationTime"
                      name="preparationTime"
                      value={mealKitData.preparationTime}
                      onChange={handleInputChange}
                      className="w-full p-3 rounded-xl bg-white/10 text-white border border-white/20 focus:ring-2 focus:ring-[#FA8072]/50 focus:outline-none transition-all hover:border-white/40 pl-10"
                      required
                    />
                    <div className="absolute left-3 top-3 text-[#FA8072]/60">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  </div>
                </div>
      
                {/* Cooking Time */}
                <div className="space-y-2">
                  <label htmlFor="cookingTime" className="block text-sm font-medium text-white/80 flex items-center">
                    <svg className="w-4 h-4 mr-2 text-[#FA8072]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Temps de cuisson (min)
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      id="cookingTime"
                      name="cookingTime"
                      value={mealKitData.cookingTime}
                      onChange={handleInputChange}
                      className="w-full p-3 rounded-xl bg-white/10 text-white border border-white/20 focus:ring-2 focus:ring-[#FA8072]/50 focus:outline-none transition-all hover:border-white/40 pl-10"
                      required
                    />
                    <div className="absolute left-3 top-3 text-[#FA8072]/60">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  </div>
                </div>

              </motion.div>
            )}
      
           {/* Ingredients Section */}
{activeSection === 'ingredients' && (
  <motion.div 
    className="grid md:grid-cols-2 gap-6 p-6 rounded-2xl bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-lg border border-white/10"
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4 }}
  >
    {/* Left Column */}
    <div>
      <label 
        htmlFor="ingredientSearch" 
        className="block mb-3 font-medium text-white/90 flex items-center"
      >
        <svg className="w-5 h-5 mr-2 text-[#FA8072]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        Recherche d'ingrédient
      </label>

      <div className="relative mb-6">
        <input
          type="text"
          id="ingredientSearch"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full p-3 rounded-xl bg-white/10 text-white border border-white/20 placeholder-white/50 focus:ring-2 focus:ring-[#FA8072]/50 focus:outline-none transition-all pl-10"
          placeholder="Rechercher un ingrédient"
        />
        <div className="absolute left-3 top-3 text-[#FA8072]/60">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      <div className="mt-4">
        <h3 className="font-medium mb-3 text-white/90 flex items-center">
          <svg className="w-5 h-5 mr-2 text-[#FA8072]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
          Ingrédients disponibles
        </h3>
        <div className="space-y-2 max-h-96 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent">
        {filteredIngredients.length > 0 ? (
  filteredIngredients.map(ingredient => (
    <motion.div 
      key={ingredient._id} 
      className="flex justify-between items-center p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all"
      whileHover={{ x: 5 }}
    >
      <div className="flex items-center space-x-3">
        {/* Image de l'ingrédient */}
        <div className="w-8 h-8 rounded-full bg-white/10 overflow-hidden flex-shrink-0">
          {ingredient.image ? (
            <img 
              src={ingredient.image} 
              alt={ingredient.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[#FA8072]/50">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          )}
        </div>
        <span className="text-white">{ingredient.name}</span>
      </div>
      <motion.button
        type="button"
        onClick={() => handleAddIngredient(ingredient._id)}
        className="p-1.5 rounded-full bg-[#FA8072]/80 hover:bg-[#FA8072] transition-all"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        <svg className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
        </svg>
      </motion.button>
    </motion.div>
  ))
 ) : (
            <div className="p-4 rounded-xl bg-white/5 border border-dashed border-white/10 text-center">
              <p className="text-white/60">Aucun ingrédient trouvé</p>
            </div>
          )}
        </div>
      </div>
    </div>

    {/* Right Column */}
<div className="space-y-4">
  <h3 className="text-lg font-semibold text-white/90 flex items-center">
    <svg className="w-5 h-5 mr-2 text-[#FA8072]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
    </svg>
    Ingrédients sélectionnés
  </h3>

  {selectedIngredients.length > 0 ? (
    <div className="space-y-4">
      {selectedIngredients.map((ingredient, index) => (
        <motion.div key={index} className="p-4 rounded-xl bg-gradient-to-r from-white/5 to-white/[0.02] backdrop-blur-lg border border-white/10 hover:border-[#FA8072]/30 transition-all">
          <div className="flex justify-between items-center mb-3">
            <div className="flex items-center space-x-3">
              {/* Image et nom de l'ingrédient */}
              <div className="w-8 h-8 rounded-full bg-white/10 overflow-hidden flex-shrink-0">
                {ingredient.ingredient.image ? (
                  <img src={ingredient.ingredient.image} alt={ingredient.ingredient.name} className="w-full h-full object-cover"/>
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[#FA8072]/50">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                    </svg>
                  </div>
                )}
              </div>
              <span className="text-white font-medium text-sm">
                {ingredient.ingredient.name}
              </span>
            </div>
            <motion.button
              type="button"
              onClick={() => handleRemoveIngredient(ingredient.ingredient._id)}
              className="p-1.5 rounded-lg bg-white/5 hover:bg-[#FA8072]/20 transition-all group"
              whileHover={{ scale: 1.1 }}
            >
              <svg className="h-4 w-4 text-[#FA8072] group-hover:text-white transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
              </svg>
            </motion.button>
          </div>

          {/* Champs modifiables: quantité seulement */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-white/70 mb-1">Quantité</label>
              <div className="relative">
                <input
                  type="number"
                  name="quantity"
                  value={ingredient.quantity}
                  onChange={(e) => handleIngredientChange(e, ingredient.ingredient._id)}
                  className="w-full p-2 pl-8 rounded-lg bg-white/5 border border-white/10 focus:border-[#FA8072] focus:ring-1 focus:ring-[#FA8072]/30 text-white placeholder-white/40 transition-all"
                  min="0"
                  step="0.1"
                  placeholder="0.0"
                />
                <div className="absolute left-2.5 top-2.5 text-white/30">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m0-4h.01"/>
                  </svg>
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-white/70 mb-1">Unité</label>
              <div className="p-2 rounded-lg bg-white/5 border border-white/10 text-white">
                {ingredient.unit} {/* Affiche simplement l'unité sans champ de modification */}
              </div>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  ) : (
    <div className="p-4 rounded-xl bg-white/5 border border-dashed border-white/10 text-center">
      <p className="text-white/60">Aucun ingrédient sélectionné</p>
    </div>
  )}
</div>

       </motion.div>
        )}

            {/* Recipe Section */}
            {activeSection === 'recipe' && (
              <motion.div 
                className="p-6 rounded-2xl bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-lg border border-white/10"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
              >
                
                <div className="flex justify-between items-center mb-6">
                  <h3 className="font-medium text-white/90 flex items-center">
                    <svg className="w-5 h-5 mr-2 text-[#FA8072]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                    </svg>
                    Étapes de la recette
                  </h3>
                  <motion.button
                    type="button"
                    onClick={handleAddStep}
                    className="flex items-center px-4 py-2 rounded-lg transition-all bg-[#FA8072] hover:bg-[#E57373] text-white"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <svg className="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    Ajouter une étape
                  </motion.button>
                </div>
      
                {mealKitData.recipeSteps.length > 0 ? (
                  <div className="space-y-4">
                    {mealKitData.recipeSteps.map((step, index) => (
                      <motion.div 
                        key={index} 
                        className="p-5 rounded-xl bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-lg border border-white/10 hover:border-[#FA8072]/30 transition-all group"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <div className="flex justify-between items-start mb-4">
                          <div className="flex items-start">
                            <div 
                              className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center mr-3 font-bold bg-[#FA8072] text-white shadow-md shadow-[#FA8072]/30"
                            >
                              {index + 1}
                            </div>
                            <motion.button
                              type="button"
                              onClick={() => handleRemoveStep(index)}
                              className="p-1 rounded-full opacity-0 group-hover:opacity-100 transition-all text-[#FA8072] hover:text-white"
                              whileHover={{ scale: 1.1 }}
                            >
                              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </motion.button>
                          </div>
                        </div>
                        <div className="space-y-4 pl-11">
                          <div>
                            <label className="block text-sm text-white/70 mb-2 flex items-center">
                              <svg className="w-4 h-4 mr-2 text-[#FA8072]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                              Description
                            </label>
                            <textarea
                              name="description"
                              value={step.description}
                              onChange={(e) => handleRecipeStepChange(e, index)}
                              className="w-full p-3 rounded-xl bg-white/10 text-white border border-white/20 placeholder-white/50 focus:ring-2 focus:ring-[#FA8072]/50 focus:outline-none transition-all hover:border-white/40"
                              rows="3"
                              placeholder="Décrivez cette étape de la recette..."
                            />
                          </div>
                          <div>
                            <label className="block text-sm text-white/70 mb-2 flex items-center">
                              <svg className="w-4 h-4 mr-2 text-[#FA8072]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                              </svg>
                              Conseils (optionnel)
                            </label>
                            <textarea
                              name="tips"
                              value={step.tips}
                              onChange={(e) => handleRecipeStepChange(e, index)}
                              className="w-full p-3 rounded-xl bg-white/10 text-white border border-white/20 placeholder-white/50 focus:ring-2 focus:ring-[#FA8072]/50 focus:outline-none transition-all hover:border-white/40"
                              rows="2"
                              placeholder="Ajoutez des conseils ou astuces..."
                            />
                          </div>
                          {/* Dans la section Recipe Steps, à l'intérieur du map des steps */}
<div className="mt-4">
  <label className="block text-sm text-white/70 mb-2 flex items-center">
    <svg className="w-4 h-4 mr-2 text-[#FA8072]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
    Images pour cette étape (max 5)
  </label>
  
  {/* Upload d'image pour l'étape */}
  <div className="relative mt-2 mb-4">
    <label className="flex flex-col items-center justify-center p-4 rounded-xl border-2 border-dashed border-white/30 hover:border-[#FA8072]/50 bg-white/5 cursor-pointer transition-all">
      <svg className="w-8 h-8 text-[#FA8072]/60 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
      </svg>
      <span className="text-sm text-white/60">Ajouter une image</span>
      <input 
        type="file" 
        accept="image/*" 
        onChange={(e) => handleStepImageChange(e, index)} 
        className="hidden" 
        disabled={step.images && step.images.length >= 5}
      />
    </label>
  </div>
  
  {/* Affichage des images de l'étape */}
  {step.images && step.images.length > 0 && (
    <div className="flex flex-wrap gap-3 mt-2">
      {step.images.map((image, imgIndex) => (
        <motion.div 
          key={imgIndex} 
          className="relative group"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: imgIndex * 0.1 }}
        >
          <img
            src={image}
            alt={`Étape ${index + 1} image ${imgIndex + 1}`}
            className="w-16 h-16 object-cover rounded-lg border border-white/20 group-hover:border-[#FA8072]/50 transition-all"
          />
          <motion.button 
            className="absolute -top-2 -right-2 bg-[#FA8072] text-white rounded-full w-5 h-5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all shadow-lg"
            whileHover={{ scale: 1.1 }}
            onClick={() => handleRemoveStepImage(index, imgIndex)}
          >
            ×
          </motion.button>
        </motion.div>
      ))}
    </div>
  )}
</div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <motion.div 
                    className="p-6 rounded-xl bg-gradient-to-br from-white/5 to-white/[0.02] border-2 border-dashed border-white/10 text-center backdrop-blur-lg transition-all hover:border-[#FA8072]/40"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <svg className="mx-auto h-10 w-10 text-[#FA8072]/60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                    <h4 className="mt-3 text-sm font-medium text-white">Aucune étape de recette ajoutée</h4>
                    <p className="mt-1 text-xs text-white/60">Commencez par ajouter des étapes à votre recette</p>
                  </motion.div>
                )}
              </motion.div>
            )}
      
            {/* Nutrition Section */}
            {activeSection === 'nutrition' && (
              <motion.div 
                className="grid md:grid-cols-2 gap-6 p-6 rounded-2xl bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-lg border border-white/10"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
              >
                <div>
                  <h3 className="font-medium text-white/90 mb-6 flex items-center">
                    <svg className="w-5 h-5 mr-2 text-[#FA8072]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                    </svg>
                    Informations nutritionnelles (par portion)
                  </h3>
                  <div className="space-y-6">
                    <div>
                      <label htmlFor="calories" className="block text-sm text-white/70 mb-2 flex items-center">
                        <svg className="w-4 h-4 mr-2 text-[#FA8072]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        Calories (kcal)
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          id="calories"
                          name="calories"
                          value={mealKitData.nutritionalInfo.calories}
                          onChange={handleInputChange}
                          className="w-full p-3 rounded-xl bg-white/10 text-white border border-white/20 placeholder-white/50 focus:ring-2 focus:ring-[#FA8072]/50 focus:outline-none transition-all hover:border-white/40 pl-10"
                          required
                        />
                        <div className="absolute left-3 top-3 text-[#FA8072]/60">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                          </svg>
                        </div>
                      </div>
                    </div>
                    <div>
                      <label htmlFor="proteins" className="block text-sm text-white/70 mb-2 flex items-center">
                        <svg className="w-4 h-4 mr-2 text-[#FA8072]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.871 4A17.926 17.926 0 003 12c0 2.874.673 5.59 1.871 8m14.13 0a17.926 17.926 0 001.87-8c0-2.874-.673-5.59-1.87-8M9 9h1.246a1 1 0 01.961.725l1.586 5.55a1 1 0 00.961.725H15m1-7h-.08a2 2 0 00-1.519.698L9.6 15.302A2 2 0 018.08 16H8" />
                        </svg>
                        Protéines (g)
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          id="proteins"
                          name="proteins"
                          value={mealKitData.nutritionalInfo.proteins}
                          onChange={handleInputChange}
                          className="w-full p-3 rounded-xl bg-white/10 text-white border border-white/20 placeholder-white/50 focus:ring-2 focus:ring-[#FA8072]/50 focus:outline-none transition-all hover:border-white/40 pl-10"
                          required
                        />
                        <div className="absolute left-3 top-3 text-[#FA8072]/60">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.871 4A17.926 17.926 0 003 12c0 2.874.673 5.59 1.871 8m14.13 0a17.926 17.926 0 001.87-8c0-2.874-.673-5.59-1.87-8M9 9h1.246a1 1 0 01.961.725l1.586 5.55a1 1 0 00.961.725H15m1-7h-.08a2 2 0 00-1.519.698L9.6 15.302A2 2 0 018.08 16H8" />
                          </svg>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-8 md:mt-0">
                  <div className="space-y-6">
                    <div>
                      <label htmlFor="carbs" className="block text-sm text-white/70 mb-2 flex items-center">
                        <svg className="w-4 h-4 mr-2 text-[#FA8072]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        Glucides (g)
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          id="carbs"
                          name="carbs"
                          value={mealKitData.nutritionalInfo.carbs}
                          onChange={handleInputChange}
                          className="w-full p-3 rounded-xl bg-white/10 text-white border border-white/20 placeholder-white/50 focus:ring-2 focus:ring-[#FA8072]/50 focus:outline-none transition-all hover:border-white/40 pl-10"
                          required
                        />
                        <div className="absolute left-3 top-3 text-[#FA8072]/60">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                      </div>
                    </div>
                    <div>
                      <label htmlFor="fats" className="block text-sm text-white/70 mb-2 flex items-center">
                        <svg className="w-4 h-4 mr-2 text-[#FA8072]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                        </svg>
                        Lipides (g)
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          id="fats"
                          name="fats"
                          value={mealKitData.nutritionalInfo.fats}
                          onChange={handleInputChange}
                          className="w-full p-3 rounded-xl bg-white/10 text-white border border-white/20 placeholder-white/50 focus:ring-2 focus:ring-[#FA8072]/50 focus:outline-none transition-all hover:border-white/40 pl-10"
                          required
                        />
                        <div className="absolute left-3 top-3 text-[#FA8072]/60">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                          </svg>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
      
            {/* Navigation Buttons */}
            <motion.div 
              className="flex justify-between"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              {activeSection !== 'basic' && (
                <motion.button
                  type="button"
                  onClick={() => {
                    const sections = ['basic', 'ingredients', 'recipe', 'nutrition'];
                    const currentIndex = sections.indexOf(activeSection);
                    setActiveSection(sections[currentIndex - 1]);
                  }}
                  className="flex items-center px-6 py-3 rounded-lg font-medium transition-all bg-white/10 hover:bg-white/20 text-white"
                  whileHover={{ x: -5 }}
                >
                  <svg className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  Précédent
                </motion.button>
              )}
              
              {activeSection !== 'nutrition' ? (
                <motion.button
                  type="button"
                  onClick={() => {
                    const sections = ['basic', 'ingredients', 'recipe', 'nutrition'];
                    const currentIndex = sections.indexOf(activeSection);
                    setActiveSection(sections[currentIndex + 1]);
                  }}
                  className="flex items-center px-6 py-3 rounded-lg font-medium transition-all bg-[#FA8072] hover:bg-[#E57373] text-white ml-auto"
                  whileHover={{ x: 5 }}
                >
                  Suivant
                  <svg className="h-5 w-5 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </motion.button>
              ) : (
                <motion.button
                  type="submit"
                  className="flex items-center px-8 py-3 rounded-lg font-medium transition-all bg-gradient-to-r from-[#FA8072] to-[#FFA07A] hover:from-[#E57373] hover:to-[#FA8072] text-white shadow-lg shadow-[#FA8072]/30 ml-auto"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  disabled={loading}
                >
                  {loading ? (
                    <span className="flex items-center">
                      <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Création en cours...
                    </span>
                  ) : (
                    <>
                      <svg className="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Créer le Kit Repas
                    </>
                  )}
                </motion.button>
              )}
            </motion.div>
          </form>
        </div>
      </PageLayout>
    );
};

export default MealKitCreatePage;