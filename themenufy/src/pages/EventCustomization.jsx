import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
<<<<<<< Updated upstream
import apiService from "../services/apiService";

=======
import PageLayout from "../components/PageLayout";
 // Assurez-vous que le chemin est correct
>>>>>>> Stashed changes
const EventCustomization = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [eventDate, setEventDate] = useState('');
  const [guestCount, setGuestCount] = useState(10);
  const [theme, setTheme] = useState('');
  const [specialRequirements, setSpecialRequirements] = useState('');
  const [dishes, setDishes] = useState([]);
  const [selectedDishes, setSelectedDishes] = useState([]);
  const [customizations, setCustomizations] = useState({});
  const [quantities, setQuantities] = useState({});
  const [specialInstructions, setSpecialInstructions] = useState({});
  const [activeStep, setActiveStep] = useState(1);
  
  // Modified states - using static event types
const [eventTypes] = useState([
  { _id: '1', name: 'Anniversaire' },
  { _id: '2', name: 'Apéritif' },
  { _id: '3', name: 'Brunch' },
  { _id: '4', name: 'Café entre amis' },
  { _id: '5', name: 'Déjeuner d\'affaires' },
  { _id: '6', name: 'Dîner familial' },
  { _id: '7', name: 'Dîner gastronomique' },
  { _id: '8', name: 'Dîner hivernal' },
  { _id: '9', name: 'Dîner romantique' },
  { _id: '10', name: 'Fête traditionnelle' },
  { _id: '11', name: 'Goûter' },
  { _id: '12', name: 'Mariage' },
  { _id: '13', name: 'Pique-nique' },
  { _id: '14', name: 'Repas familial' },
  { _id: '15', name: 'Repas léger' },
  { _id: '16', name: 'Soirée cinéma' },
  { _id: '17', name: 'Soirée élégante' },
  { _id: '18', name: 'Soirée italienne' }
]);

  const [selectedEventType, setSelectedEventType] = useState('');
  const [filteredDishes, setFilteredDishes] = useState([]);
  
  const colors = {
<<<<<<< Updated upstream
    primary: '#FF6B6B',       // Coral red
    secondary: '#4ECDC4',     // Teal
    accent: '#FFE66D',        // Yellow
    dark: '#292F36',          // Dark slate
    light: '#F7FFF7',         // Off-white
    background: 'transparent', // Light background
    warning: '#FF9F1C',       // Orange
    success: '#2EC4B6'        // Green-teal
=======
    primary: '#FF6B6B',
    secondary: '#4ECDC4',
    accent: '#FFE66D',
    dark: '#292F36',
    light: '#F7FFF7',
    background: 'transparent',
    warning: '#FF9F1C',
    success: '#2EC4B6'
>>>>>>> Stashed changes
  };
 
  // Fetch event types
  useEffect(() => {
    const fetchDishes = async () => {
      try {
        setLoading(true);
        const response = await axios.get('http://localhost:5000/api/dishes');
        setDishes(response.data || []);
        setLoading(false);
      } catch (error) {
        console.error('Erreur de chargement:', error);
        toast.error('Échec du chargement des plats');
        setLoading(false);
      }
    };

    fetchDishes();
  }, []);

  // Récupérer uniquement les plats
  useEffect(() => {
    const fetchDishes = async () => {
      try {
        setLoading(true);
        const response = await axios.get('http://localhost:5000/api/dishes');
        setDishes(response.data || []);
        setLoading(false);
      } catch (error) {
        console.error('Erreur de chargement:', error);
        toast.error('Échec du chargement des plats');
        setLoading(false);
      }
    };

    fetchDishes();
  }, []);

  // Filter dishes based on event type
  useEffect(() => {
    if (selectedEventType && dishes.length > 0) {
      setFilteredDishes(dishes.filter(dish => 
        dish.recommendedForEvents && 
        dish.recommendedForEvents.includes(selectedEventType)
      ));
    } else {
      setFilteredDishes(dishes);
    }
  }, [selectedEventType, dishes]);

  // Added missing handlers
  const handleEventTypeChange = (e) => {
    setSelectedEventType(e.target.value);
  };

  const handleQuantityChange = (dishId, value) => {
    const quantity = parseInt(value);
    if (isNaN(quantity) || quantity < 1) return;
    
    setQuantities(prev => ({
      ...prev,
      [dishId]: quantity
    }));
  };

  const handleCustomizationChange = (dishId, optionName, value) => {
    setCustomizations(prev => ({
      ...prev,
      [dishId]: {
        ...prev[dishId],
        [optionName]: value
      }
    }));
  };

  const handleSpecialInstructionsChange = (dishId, value) => {
    setSpecialInstructions(prev => ({
      ...prev,
      [dishId]: value
    }));
  };

  const goToNextStep = () => {
    setActiveStep(prev => Math.min(prev + 1, 4));
  };

  const goToPreviousStep = () => {
    setActiveStep(prev => Math.max(prev - 1, 1));
  };

  const calculateTotalPrice = () => {
    return selectedDishes.reduce((total, dishId) => {
      const dish = dishes.find(d => d._id === dishId);
      if (!dish) return total;
      
      const quantity = quantities[dishId] || 1;
      let dishPrice = dish.basePrice * quantity;
      
      if (customizations[dishId]) {
        Object.entries(customizations[dishId]).forEach(([optionName, selectedValue]) => {
          const option = dish.customizationOptions
            ?.find(opt => opt.name === optionName)
            ?.options.find(o => o.name === selectedValue);
            
          if (option?.price) {
            dishPrice += option.price * quantity;
          }
        });
      }
      
      return total + dishPrice;
    }, 0).toFixed(2);
  };
<<<<<<< Updated upstream
  
  // Vérifier si les détails de l'événement sont valides pour passer à l'étape suivante
  const isEventDetailsValid = () => {
    return selectedEventType && eventDate && guestCount > 0;
  };
  
  // Passer à l'étape suivante
  const goToNextStep = () => {
    if (activeStep === 1 && !isEventDetailsValid()) {
      toast.error('Veuillez remplir tous les champs obligatoires avant de continuer');
      return;
    }
    
    if (activeStep === 2 && selectedDishes.length === 0) {
      toast.error('Veuillez sélectionner au moins un plat avant de continuer');
      return;
    }
    
    setActiveStep(prev => Math.min(prev + 1, 4));
  };
  
  // Revenir à l'étape précédente
  const goToPreviousStep = () => {
    setActiveStep(prev => Math.max(prev - 1, 1));
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
  
    if (!selectedEventType || !eventDate || guestCount <= 0 || selectedDishes.length === 0) {
      toast.error('Veuillez remplir tous les champs obligatoires');
      return;
    }
  
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Token non trouvé. Veuillez vous reconnecter.");
      return;
    }
  
    try {
      setLoading(true);
  
      const orderData = {
        eventType: selectedEventType,
        eventDate,
        guestCount,
        theme,
        specialRequirements,
        dishes: selectedDishes.map(dishId => ({
          dishId,
          quantity: quantities[dishId] || 1,
          customizations: customizations[dishId] || {},
          specialInstructions: specialInstructions[dishId] || ''
        }))
      };
  
      await apiService.post('/api/custom-orders', orderData, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
  
      toast.success('Votre commande personnalisée a été enregistrée avec succès!');
      navigate('/account/orders');
    } catch (error) {
      console.error('Erreur lors de la soumission de la commande:', error);
      toast.error('Impossible de créer la commande. Veuillez réessayer.');
=======

  const addToCart = async () => {
    try {
      setLoading(true);
      
      const orderData = {
        eventDetails: {
          eventType: selectedEventType,
          date: eventDate,
          guestCount,
          theme,
          specialRequirements
        },
        items: selectedDishes.map(dishId => {
          const dish = dishes.find(d => d._id === dishId);
          return {
            dishId,
            name: dish?.name,
            quantity: quantities[dishId] || 1,
            unitPrice: dish?.basePrice,
            customizations: customizations[dishId] || {},
            specialInstructions: specialInstructions[dishId] || ''
          };
        }),
        totalPrice: parseFloat(calculateTotalPrice())
      };
      
      // Get token from localStorage
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Vous devez vous connecter pour ajouter au panier');
        navigate('/login'); // Redirect to login if not authenticated
        return;
      }
      
      // Send request with proper authorization header
      const response = await axios.post('http://localhost:5000/api/orders/cart', orderData, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      
      toast.success('Votre événement a été ajouté au panier avec succès !');
      navigate('/panier');
    } catch (error) {
      console.error('Erreur lors de l\'ajout au panier:', error);
      
      if (error.response?.status === 401) {
        toast.error('Session expirée, veuillez vous reconnecter');
        navigate('/login');
      } else {
        toast.error(error.response?.data?.message || 'Échec de l\'ajout au panier');
      }
>>>>>>> Stashed changes
    } finally {
      setLoading(false);
    }
  };
  
<<<<<<< Updated upstream
  // Données fictives pour le développement si l'API n'est pas disponible
  const tempEventTypes = [
    { _id: '1', name: 'Mariage' },
    { _id: '2', name: 'Anniversaire' },
    { _id: '3', name: 'Réunion d\'entreprise' },
    { _id: '4', name: 'Dîner privé' }
  ];
  
  // Utiliser les données réelles ou les données fictives si vide
  const displayEventTypes = eventTypes.length > 0 ? eventTypes : tempEventTypes;
  
  // Données fictives pour les plats si nécessaire pour le développement
  const tempDishes = [
    {
      _id: 'd1',
      name: 'Tartare de saumon',
      description: 'Saumon frais coupé en dés avec avocat et herbes fraîches',
      basePrice: 12.50,
      category: 'Entrée',
      image: '/images/salmon-tartare.jpg',
      allergens: ['Poisson', 'Lactose'],
      customizationOptions: [
        {
          name: 'Niveau d\'épices',
          options: [
            { name: 'Doux', price: 0 },
            { name: 'Moyen', price: 0 },
            { name: 'Épicé', price: 0 }
          ]
        },
        {
          name: 'Accompagnement',
          options: [
            { name: 'Pain grillé', price: 0 },
            { name: 'Chips de légumes', price: 2 }
          ]
        }
      ]
    },
    {
      _id: 'd2',
      name: 'Filet de bœuf',
      description: 'Filet de bœuf grillé avec sauce au poivre',
      basePrice: 28.00,
      category: 'Plat principal',
      image: '/images/beef.jpg',
      allergens: ['Gluten', 'Lactose'],
      customizationOptions: [
        {
          name: 'Cuisson',
          options: [
            { name: 'Bleu', price: 0 },
            { name: 'Saignant', price: 0 },
            { name: 'À point', price: 0 },
            { name: 'Bien cuit', price: 0 }
          ]
        },
        {
          name: 'Accompagnement',
          options: [
            { name: 'Pommes de terre rôties', price: 0 },
            { name: 'Légumes grillés', price: 0 },
            { name: 'Purée de pommes de terre à la truffe', price: 3.5 }
          ]
        }
      ]
    }
  ];
  
  // Si aucun plat disponible mais le type d'événement est sélectionné, utiliser les données fictives
  const displayDishes = selectedEventType && availableDishes.length === 0 ? tempDishes : availableDishes;
  
  if (loading && (!eventTypes || eventTypes.length === 0)) {
    return (
      <div className="flex justify-center items-center min-h-screen" style={{ backgroundColor: colors.background }}>
        <div className="animate-pulse flex flex-col items-center">
          <div className="h-12 w-12 rounded-full mb-4" style={{ backgroundColor: colors.primary }}></div>
          <div className="text-white">Chargement des options...</div>
        </div>
=======
  
  // Calcul du prix total
  const totalPrice = useMemo(() => {
    return selectedDishes.reduce((total, dishId) => {
      const dish = dishes.find(d => d._id === dishId);
      if (!dish) return total;
      
      const quantity = quantities[dishId] || 1;
      let dishPrice = dish.basePrice * quantity;
      
      if (customizations[dishId]) {
        Object.entries(customizations[dishId]).forEach(([optionName, selectedValue]) => {
          const option = dish.customizationOptions
            ?.find(opt => opt.name === optionName)
            ?.options.find(o => o.name === selectedValue);
            
          if (option?.price) {
            dishPrice += option.price * quantity;
          }
        });
      }
      
      return total + dishPrice;
    }, 0).toFixed(2);
  }, [selectedDishes, quantities, customizations, dishes]);

  // Exemple de gestion des options de personnalisation
  const renderCustomizationOptions = (dish) => {
    return dish.customizationOptions?.map((option, index) => (
      <div key={index} className="mb-4">
        <label className="block text-sm font-medium mb-1">
          {option.name}
        </label>
        <select
          onChange={(e) => handleCustomizationChange(dish._id, option.name, e.target.value)}
          className="w-full p-2 border rounded"
        >
          <option value="">Sélectionnez...</option>
          {option.options.map((opt, i) => (
            <option key={i} value={opt.name}>
              {opt.name} {opt.price ? `(+${opt.price}€)` : ''}
            </option>
          ))}
        </select>
>>>>>>> Stashed changes
      </div>
    ));
  };

  // Exemple de gestion de la sélection de plat
  const toggleDishSelection = (dishId) => {
    setSelectedDishes(prev => 
      prev.includes(dishId) 
        ? prev.filter(id => id !== dishId) 
        : [...prev, dishId]
    );
    
    if (!selectedDishes.includes(dishId)) {
      setQuantities(prev => ({ ...prev, [dishId]: 1 }));
    } else {
      const newQuantities = { ...quantities };
      delete newQuantities[dishId];
      setQuantities(newQuantities);
      
      const newCustomizations = { ...customizations };
      delete newCustomizations[dishId];
      setCustomizations(newCustomizations);
    }
  };
  return (
<<<<<<< Updated upstream
    <div className="container mx-auto px-4 py-8 max-w-6xl" style={{ backgroundColor: colors.background }}>
      <div className="relative z-10 mb-12">
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-white">Personnalisation des plats pour votre événement</h1>
          <p className="text-white mt-2">Créez un menu sur mesure pour votre événement spécial</p>
        </div>
      
        {/* Indicateur de progression */}
        <div className="flex justify-center mb-8">
          <div className="flex w-full max-w-3xl">
            {[1, 2, 3, 4].map((step) => (
              <div key={step} className="flex-1 relative">
                <div 
                  className={`h-2 ${step === 1 ? 'rounded-l-full' : ''} ${step === 4 ? 'rounded-r-full' : ''}`}
                  style={{ 
                    backgroundColor: activeStep >= step ? colors.primary : `${colors.primary}40`,
                  }}
                ></div>
                <div 
                  className={`absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center font-bold transition-all duration-300 ${activeStep === step ? 'scale-125' : ''}`}
                  style={{ 
                    backgroundColor: activeStep >= step ? colors.primary : `${colors.primary}40`,
                    color: 'white',
                    border: '2px solid transparent',
                    borderColor: activeStep === step ? 'white' : 'transparent'
                  }}
                >
                  {step}
                </div>
                <div className="absolute top-6 left-1/2 transform -translate-x-1/2 text-center">
                  <div className="text-xs text-white opacity-80">
                    {step === 1 && 'Détails'}
                    {step === 2 && 'Plats'}
                    {step === 3 && 'Personnalisation'}
                    {step === 4 && 'Récapitulatif'}
                  </div>
                </div>
              </div>
            ))}
=======
    <PageLayout>
      <div className="container mx-auto px-4 py-8 max-w-6xl" style={{ backgroundColor: colors.background }}>
        <div className="relative z-10 mb-12">
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-white">Personnalisation des plats pour votre événement</h1>
            <p className="text-white mt-2">Créez un menu sur mesure pour votre événement spécial</p>
>>>>>>> Stashed changes
          </div>
        
          <div className="flex justify-center mb-8">
            <div className="flex w-full max-w-3xl">
              {[1, 2, 3, 4].map((step) => (
                <div key={step} className="flex-1 relative">
                  <div 
                    className={`h-2 ${step === 1 ? 'rounded-l-full' : ''} ${step === 4 ? 'rounded-r-full' : ''}`}
                    style={{ 
                      backgroundColor: activeStep >= step ? colors.primary : `${colors.primary}40`,
                    }}
                  ></div>
                  <div 
                    className={`absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center font-bold transition-all duration-300 ${activeStep === step ? 'scale-125' : ''}`}
                    style={{ 
                      backgroundColor: activeStep >= step ? colors.primary : `${colors.primary}40`,
                      color: 'white',
                      border: '2px solid transparent',
                      borderColor: activeStep === step ? 'white' : 'transparent'
                    }}
                  >
                    {step}
                  </div>
                  <div className="absolute top-6 left-1/2 transform -translate-x-1/2 text-center">
                    <div className="text-xs text-white opacity-80">
                      {step === 1 && 'Détails'}
                      {step === 2 && 'Plats'}
                      {step === 3 && 'Personnalisation'}
                      {step === 4 && 'Récapitulatif'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        <div className="rounded-2xl shadow-lg backdrop-blur-md bg-white/5 p-6 mb-10">
        {/* ÉTAPE 1: Détails de l'événement */}
{activeStep === 1 && (
  <div className="space-y-6">
    <h2 className="text-2xl font-bold text-white mb-6">
      1. Détails de l'événement
    </h2>

    <div className="grid md:grid-cols-2 gap-6">
      {/* Type d'événement */}
      <div className="space-y-2">
        <label htmlFor="eventType" className="block text-white font-medium">
          Type d'événement
        </label>
        <select
          id="eventType"
          value={selectedEventType}
          onChange={handleEventTypeChange}
          required
          className="w-full p-3 rounded-lg text-black border border-white/30 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-opacity-50"
        >
          <option value="">Sélectionnez un type d'événement</option>
          {eventTypes.map((type) => (
            <option key={type._id} value={type.name}>
              {type.name}
            </option>
          ))}
        </select>
      </div>

      {/* Date de l'événement */}
      <div className="space-y-2">
        <label htmlFor="eventDate" className="block text-white font-medium">
          Date de l'événement
        </label>
        <input
          type="date"
          id="eventDate"
          value={eventDate}
          onChange={(e) => setEventDate(e.target.value)}
          min={new Date().toISOString().split('T')[0]}
          required
          className="w-full p-3 rounded-lg bg-white/10 border border-white/30 text-white focus:outline-none focus:ring-2 focus:ring-primary focus:ring-opacity-50"
        />
      </div>

      {/* Nombre d'invités */}
      <div className="space-y-2">
        <label htmlFor="guestCount" className="block text-white font-medium">
          Nombre d'invités
        </label>
        <input
          type="number"
          id="guestCount"
          value={guestCount}
          onChange={(e) => setGuestCount(parseInt(e.target.value))}
          min="1"
          required
          className="w-full p-3 rounded-lg bg-white/10 border border-white/30 text-white focus:outline-none focus:ring-2 focus:ring-primary focus:ring-opacity-50"
        />
      </div>

      {/* Thème de l'événement */}
      <div className="space-y-2">
        <label htmlFor="theme" className="block text-white font-medium">
          Thème de l'événement
        </label>
        <input
          type="text"
          id="theme"
          value={theme}
          onChange={(e) => setTheme(e.target.value)}
          placeholder="Ex: Champêtre, Vintage, Moderne..."
          className="w-full p-3 rounded-lg bg-white/10 border border-white/30 text-white focus:outline-none focus:ring-2 focus:ring-primary focus:ring-opacity-50"
        />
      </div>

      {/* Exigences particulières */}
      <div className="md:col-span-2 space-y-2">
        <label htmlFor="specialRequirements" className="block text-white font-medium">
          Exigences particulières
        </label>
        <textarea
          id="specialRequirements"
          value={specialRequirements}
          onChange={(e) => setSpecialRequirements(e.target.value)}
          placeholder="Précisez toute exigence spécifique pour votre événement"
          rows="3"
          className="w-full p-3 rounded-lg bg-white/10 border border-white/30 text-white focus:outline-none focus:ring-2 focus:ring-primary focus:ring-opacity-50"
        />
      </div>
    </div>

    <div className="flex justify-end mt-8">
      <button
        type="button"
        className="px-6 py-3 rounded-lg font-medium shadow-md transition-all duration-300 hover:shadow-lg"
        style={{ backgroundColor: colors.primary, color: 'white' }}
        onClick={goToNextStep}
      >
        Continuer à la sélection des plats
      </button>
    </div>
  </div>
)}

          {/* ÉTAPE 2: Sélection des plats */}
          {activeStep === 2 && (
            <div>
              <h2 className="text-2xl font-bold text-white mb-6">2. Sélection des plats</h2>
              <p className="text-white opacity-80 mb-6">
                Sélectionnez les plats que vous souhaitez pour votre {selectedEventType}. 
                Cliquez sur un plat pour l'ajouter à votre sélection.
              </p>
              
              {loading ? (
                <div className="flex justify-center py-12">
                  <div className="animate-pulse flex flex-col items-center">
                    <div className="h-12 w-12 rounded-full mb-4" style={{ backgroundColor: colors.primary }}></div>
                    <div className="text-white">Chargement des plats...</div>
                  </div>
                </div>
              ) : filteredDishes.length === 0 ? (
                <div className="text-white opacity-80 p-6 text-center">Aucun plat disponible pour ce type d'événement</div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredDishes.map(dish => (
                    <div 
                      key={dish._id} 
                      className={`rounded-xl overflow-hidden transition-all duration-300 cursor-pointer transform hover:scale-105 hover:shadow-xl ${selectedDishes.includes(dish._id) ? 'ring-2 scale-105' : ''}`}
                      onClick={() => toggleDishSelection(dish._id)}
                      style={{ 
                        backgroundColor: 'rgba(255, 255, 255, 0.05)', 
                        borderColor: selectedDishes.includes(dish._id) ? colors.primary : 'transparent',
                      }}
                    >
                      <div className="aspect-video overflow-hidden relative">
                        <img 
                          src={dish.image || '/placeholder-food.jpg'} 
                          alt={dish.name} 
                          className="w-full h-full object-cover"
                        />
                        {selectedDishes.includes(dish._id) && (
                          <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                            <div 
                              className="w-10 h-10 rounded-full flex items-center justify-center"
                              style={{ backgroundColor: colors.primary }}
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                            </div>
                          </div>
                        )}
                        <div 
                          className="absolute top-2 right-2 px-3 py-1 rounded-full text-xs font-medium"
                          style={{ backgroundColor: colors.primary, color: 'white' }}
                        >
                          {dish.category}
                        </div>
                      </div>
                      <div className="p-4">
                        <h3 className="text-lg font-semibold text-white">{dish.name}</h3>
                        <p className="text-white opacity-80 text-sm mt-1 line-clamp-2">{dish.description}</p>
                        <div className="flex justify-between items-center mt-4">
                          <p className="text-white font-bold">{dish.basePrice.toFixed(2)}€</p>
                          {dish.allergens && dish.allergens.length > 0 && (
                            <div className="text-xs opacity-70 text-white">
                              Allergènes: {dish.allergens.join(', ')}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              
              <div className="mt-8 p-4 rounded-lg" style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }}>
                <p className="text-white">
                  <strong>Plats sélectionnés:</strong> {selectedDishes.length} 
                  {selectedDishes.length > 0 && (
                    <span className="opacity-80"> - {selectedDishes.map(id => {
                      const dish = filteredDishes.find(d => d._id === id);
                      return dish ? dish.name : '';
                    }).filter(Boolean).join(', ')}</span>
                  )}
                </p>
              </div>
              
              <div className="flex justify-between mt-8">
                <button 
                  type="button" 
                  className="px-6 py-3 rounded-lg font-medium border transition-all duration-300 hover:bg-white/10"
                  style={{ borderColor: colors.primary, color: colors.primary }}
                  onClick={goToPreviousStep}
                >
                  Retour aux détails
                </button>
                <button 
                  type="button" 
                  className="px-6 py-3 rounded-lg font-medium shadow-md transition-all duration-300 hover:shadow-lg"
                  style={{ 
                    backgroundColor: selectedDishes.length === 0 ? `${colors.primary}60` : colors.primary, 
                    color: 'white',
                    cursor: selectedDishes.length === 0 ? 'not-allowed' : 'pointer'
                  }}
                  onClick={goToNextStep} 
                  disabled={selectedDishes.length === 0}
                >
                  Personnaliser les plats
                </button>
              </div>
            </div>
          )}
          
          {/* ÉTAPE 3: Personnalisation des plats */}
          {activeStep === 3 && selectedDishes.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold text-white mb-6">3. Personnalisation des plats sélectionnés</h2>
              <p className="text-white opacity-80 mb-6">
                Personnalisez chaque plat selon vos préférences et spécifiez les quantités souhaitées.
              </p>
              
              <div className="space-y-8">
                {selectedDishes.map(dishId => {
                  const dish = filteredDishes.find(d => d._id === dishId);
                  if (!dish) return null;
                  
                  return (
                    <div 
                      key={dish._id} 
                      className="rounded-xl p-6"
                      style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)' }}
                    >
                      <div className="flex items-center mb-4">
                        <div className="w-16 h-16 rounded-lg overflow-hidden mr-4">
                          <img src={dish.image || '/placeholder-food.jpg'} alt={dish.name} className="w-full h-full object-cover" />
                        </div>
                        <div>
                          <h3 className="text-xl font-semibold text-white">{dish.name}</h3>
                          <p className="text-white opacity-70">Prix de base: {dish.basePrice}€</p>
                        </div>
                      </div>
                      
                      <div className="grid md:grid-cols-2 gap-6 mt-6">
                        <div className="space-y-2">
                          <label className="block text-white font-medium">Quantité</label>
                          <div className="flex items-center">
                            <button 
                              type="button" 
                              className="w-10 h-10 rounded-l-lg flex items-center justify-center"
                              style={{ backgroundColor: `${colors.primary}40`, color: 'white' }}
                              onClick={() => handleQuantityChange(dish._id, (quantities[dishId] || 1) - 1)}
                              disabled={(quantities[dishId] || 1) <= 1}
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                              </svg>
                            </button>
                            <input 
                              type="number" 
                              value={quantities[dishId] || 1} 
                              onChange={(e) => handleQuantityChange(dish._id, e.target.value)}
                              min="1"
                              className="w-12 h-10 text-center bg-white/10 border-t border-b text-white focus:outline-none"
                              style={{ borderColor: `${colors.primary}40` }}
                            />
                            <button 
                              type="button" 
                              className="w-10 h-10 rounded-r-lg flex items-center justify-center"
                              style={{ backgroundColor: `${colors.primary}40`, color: 'white' }}
                              onClick={() => handleQuantityChange(dish._id, (quantities[dishId] || 1) + 1)}
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                              </svg>
                            </button>
                          </div>
                        </div>
                        
                        {dish.customizationOptions?.map(option => (
                          <div key={option.name} className="space-y-2">
                            <label className="block text-white font-medium">{option.name}</label>
                            <select 
                              value={customizations[dish._id]?.[option.name] || ''}
                              onChange={(e) => handleCustomizationChange(dish._id, option.name, e.target.value)}
                              className="w-full p-3 rounded-lg bg-white/10 border border-white/30 text-white focus:outline-none focus:ring-2 focus:ring-opacity-50"
                            >
                              <option value="">Sélectionner une option</option>
                              {option.options.map(opt => (
                                <option key={opt.name} value={opt.name}>
                                  {opt.name} {opt.price > 0 ? `(+${opt.price}€)` : ''}
                                </option>
                              ))}
                            </select>
                          </div>
                        ))}
                      </div>
                      
                      <div className="mt-6 space-y-2">
                        <label className="block text-white font-medium">Instructions spéciales</label>
                        <textarea
                          value={specialInstructions[dish._id] || ''}
                          onChange={(e) => handleSpecialInstructionsChange(dish._id, e.target.value)}
                          placeholder="Instructions spéciales pour ce plat"
                          rows="2"
                          className="w-full p-3 rounded-lg bg-white/10 border border-white/30 text-white focus:outline-none focus:ring-2 focus:ring-opacity-50"
                        />
                      </div>
                      
                      <div className="mt-6 pt-4 border-t border-white/10">
                        <p className="text-right text-white font-medium">
                          <span className="opacity-70 mr-2">Sous-total:</span>
                          {(() => {
                            const quantity = quantities[dishId] || 1;
                            let price = dish.basePrice * quantity;
                            
                            if (customizations[dishId]) {
                              Object.entries(customizations[dishId]).forEach(([optionName, selectedValue]) => {
                                const option = dish.customizationOptions
                                  ?.find(opt => opt.name === optionName)
                                  ?.options.find(o => o.name === selectedValue);
                                  
                                if (option && option.price) {
                                  price += option.price * quantity;
                                }
                              });
                            }
                            
                            return `${price.toFixed(2)}€`;
                          })()}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
              
              <div className="flex justify-between mt-8">
                <button 
                  type="button" 
                  className="px-6 py-3 rounded-lg font-medium border transition-all duration-300 hover:bg-white/10"
                  style={{ borderColor: colors.primary, color: colors.primary }}
                  onClick={goToPreviousStep}
                >
                  Retour à la sélection
                </button>
                <button 
                  type="button" 
                  className="px-6 py-3 rounded-lg font-medium shadow-md transition-all duration-300 hover:shadow-lg"
                  style={{ backgroundColor: colors.primary, color: 'white' }}
                  onClick={goToNextStep}
                >
                  Voir le récapitulatif
                </button>
              </div>
            </div>
          )}

          {/* ÉTAPE 4: Récapitulatif de la commande */}
          {activeStep === 4 && selectedDishes.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold text-white mb-6">4. Récapitulatif de la commande</h2>
              <p className="text-white opacity-80 mb-6">
                Vérifiez les détails de votre commande avant de la valider.
              </p>
              
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div className="rounded-xl p-6" style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)' }}>
                    <h3 className="text-xl font-semibold text-white mb-4">Détails de l'événement</h3>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-white opacity-70">Type d'événement:</span>
                        <span className="text-white font-medium">{selectedEventType}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-white opacity-70">Date:</span>
                        <span className="text-white font-medium">
                          {eventDate ? new Date(eventDate).toLocaleDateString('fr-FR') : '-'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-white opacity-70">Nombre d'invités:</span>
                        <span className="text-white font-medium">{guestCount}</span>
                      </div>
                      {theme && (
                        <div className="flex justify-between">
                          <span className="text-white opacity-70">Thème:</span>
                          <span className="text-white font-medium">{theme}</span>
                        </div>
                      )}
                      {specialRequirements && (
                        <div className="flex justify-between">
                          <span className="text-white opacity-70">Exigences particulières:</span>
                          <span className="text-white font-medium">{specialRequirements}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="space-y-6">
                  <div className="rounded-xl p-6" style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)' }}>
                    <h3 className="text-xl font-semibold text-white mb-4">Plats sélectionnés</h3>
                    <div className="space-y-4">
                      {selectedDishes.map(dishId => {
                        const dish = filteredDishes.find(d => d._id === dishId);
                        if (!dish) return null;
                        
                        const quantity = quantities[dishId] || 1;
                        let unitPrice = dish.basePrice;
                        if (customizations[dishId]) {
                          Object.entries(customizations[dishId]).forEach(([optionName, selectedValue]) => {
                            const option = dish.customizationOptions
                              ?.find(opt => opt.name === optionName)
                              ?.options.find(o => o.name === selectedValue);
                              
                            if (option && option.price) {
                              unitPrice += option.price;
                            }
                          });
                        }
                        
                        const totalPrice = unitPrice * quantity;
                        
                        return (
                          <div key={dish._id} className="pb-4 border-b border-white/10 last:border-b-0">
                            <div className="flex justify-between items-start">
                              <div>
                                <h4 className="text-white font-medium">
                                  {dish.name} <span className="opacity-70">x{quantity}</span>
                                </h4>
                                <p className="text-white opacity-70 text-sm">{totalPrice.toFixed(2)}€</p>
                              </div>
                              <div className="w-16 h-16 rounded-lg overflow-hidden">
                                <img src={dish.image || '/placeholder-food.jpg'} alt={dish.name} className="w-full h-full object-cover" />
                              </div>
                            </div>
                            
                            {customizations[dishId] && Object.entries(customizations[dishId]).length > 0 && (
                              <div className="mt-2">
                                <p className="text-xs text-white opacity-70 mb-1">Personnalisations:</p>
                                <ul className="space-y-1">
                                  {Object.entries(customizations[dishId]).map(([optionName, value]) => {
                                    const option = dish.customizationOptions
                                      ?.find(opt => opt.name === optionName)
                                      ?.options.find(o => o.name === value);
                                    
                                    return (
                                      <li key={optionName} className="text-xs text-white opacity-80">
                                        • {optionName}: {value}
                                        {option && option.price > 0 && ` (+${option.price}€)`}
                                      </li>
                                    );
                                  })}
                                </ul>
                              </div>
                            )}
                            
                            {specialInstructions[dishId] && (
                              <div className="mt-2">
                                <p className="text-xs text-white opacity-70 mb-1">Instructions spéciales:</p>
                                <p className="text-xs text-white opacity-80">{specialInstructions[dishId]}</p>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  
                  <div className="rounded-xl p-6" style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)' }}>
                    <h3 className="text-xl font-semibold text-white mb-4">Total de la commande</h3>
                    <div className="flex justify-between items-center">
                      <span className="text-white opacity-70">Total estimé:</span>
                      <span className="text-2xl font-bold" style={{ color: colors.primary }}>
                        {calculateTotalPrice()}€
                      </span>
                    </div>
                    <p className="text-xs text-white opacity-50 mt-2">
                      * Ce prix est une estimation et peut être ajusté en fonction des disponibilités et des coûts finaux.
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="flex justify-between mt-8">
                <button 
                  type="button" 
                  className="px-6 py-3 rounded-lg font-medium border transition-all duration-300 hover:bg-white/10"
                  style={{ borderColor: colors.primary, color: colors.primary }}
                  onClick={goToPreviousStep}
                >
                  Retour à la personnalisation
                </button>
                <button 
                  type="button" 
                  className="px-8 py-3 rounded-lg font-medium shadow-lg transition-all duration-300 hover:shadow-xl"
                  style={{ 
                    backgroundColor: colors.primary, 
                    color: 'white',
                    opacity: loading ? 0.7 : 1
                  }}
                  onClick={addToCart}
                  disabled={loading}
                >
                  {loading ? (
                    <span className="flex items-center">
                      <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Traitement...
                    </span>
                  ) : (
                    'Ajouter au panier'
                  )}
                </button>
              </div>
            </div>
<<<<<<< Updated upstream
            
            <div className="flex justify-between mt-8">
              <button 
                type="button" 
                className="px-6 py-3 rounded-lg font-medium border transition-all duration-300 hover:bg-white/10"
                style={{ borderColor: colors.primary, color: colors.primary }}
                onClick={goToPreviousStep}
              >
                Retour à la personnalisation
              </button>
              <button 
                type="submit" 
                className="px-8 py-3 rounded-lg font-medium shadow-lg transition-all duration-300 hover:shadow-xl"
                style={{ 
                  backgroundColor: colors.primary, 
                  color: 'white',
                  opacity: loading ? 0.7 : 1
                }}
                disabled={loading}
              >
                {loading ? (
                  <span className="flex items-center">
                    <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Traitement...
                  </span>
                ) : (
                  'Valider ma commande personnalisée'
                )}
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
=======
          )}
        </div>
      </div>
    </PageLayout>
>>>>>>> Stashed changes
  );
};

export default EventCustomization;