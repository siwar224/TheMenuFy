import React, { useState, useEffect } from 'react';
import axios from 'axios';
import apiService from "../services/apiService";

import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import './EventCustomization.css';

const EventCustomization = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [eventTypes, setEventTypes] = useState([]);
  const [selectedEventType, setSelectedEventType] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [guestCount, setGuestCount] = useState(10);
  const [theme, setTheme] = useState('');
  const [specialRequirements, setSpecialRequirements] = useState('');
  const [availableDishes, setAvailableDishes] = useState([]);
  const [selectedDishes, setSelectedDishes] = useState([]);
  const [customizations, setCustomizations] = useState({});
  const [quantities, setQuantities] = useState({});
  const [specialInstructions, setSpecialInstructions] = useState({});
  
  // État pour suivre l'étape active du formulaire
  const [activeStep, setActiveStep] = useState(1);
  
  // Récupérer les types d'événements au chargement
  useEffect(() => {
    const fetchEventTypes = async () => {
      try {
        // ✅ Utilisez apiService au lieu d'axios
        const response = await apiService.get('/api/event-types');
        const types = Array.isArray(response.data) ? response.data : [];
        setEventTypes(types);
        setLoading(false);
      } catch (error) {
        console.error('Erreur lors du chargement des types d\'événements:', error);
        toast.error('Impossible de charger les types d\'événements');
        setLoading(false);
        setEventTypes([]);
      }
    };
    
    fetchEventTypes();
  }, []);
  
  // ✅ Utilisez apiService pour tous les autres appels API
  useEffect(() => {
    const fetchRecommendedDishes = async () => {
      if (!selectedEventType) return;
      
      try {
        setLoading(true);
        const response = await apiService.get(`/api/dishes/event/${selectedEventType}`);
        const dishes = Array.isArray(response.data) ? response.data : [];
        setAvailableDishes(dishes);
        setLoading(false);
      } catch (error) {
        console.error('Erreur lors du chargement des plats recommandés:', error);
        toast.error('Impossible de charger les plats recommandés');
        setLoading(false);
        setAvailableDishes([]);
      }
    };
    
    fetchRecommendedDishes();
  }, [selectedEventType]);
  
  // Récupérer les plats recommandés quand le type d'événement change
  useEffect(() => {
    const fetchRecommendedDishes = async () => {
      if (!selectedEventType) return;
      
      try {
        setLoading(true);
        const response = await axios.get(`/api/dishes/event/${selectedEventType}`);
        // S'assurer que availableDishes est toujours un tableau
        const dishes = Array.isArray(response.data) ? response.data : [];
        setAvailableDishes(dishes);
        setLoading(false);
      } catch (error) {
        console.error('Erreur lors du chargement des plats recommandés:', error);
        toast.error('Impossible de charger les plats recommandés');
        setLoading(false);
        // En cas d'erreur, s'assurer que availableDishes reste un tableau vide
        setAvailableDishes([]);
      }
    };
    
    fetchRecommendedDishes();
  }, [selectedEventType]);
  
  const handleEventTypeChange = (e) => {
    setSelectedEventType(e.target.value);
    // Réinitialiser la sélection de plats
    setSelectedDishes([]);
    setCustomizations({});
    setQuantities({});
    setSpecialInstructions({});
  };
  
  const toggleDishSelection = (dishId) => {
    const isDishSelected = selectedDishes.includes(dishId);
    
    if (isDishSelected) {
      // Désélectionner le plat
      setSelectedDishes(selectedDishes.filter(id => id !== dishId));
      
      // Supprimer les personnalisations, quantités et instructions
      const newCustomizations = { ...customizations };
      delete newCustomizations[dishId];
      setCustomizations(newCustomizations);
      
      const newQuantities = { ...quantities };
      delete newQuantities[dishId];
      setQuantities(newQuantities);
      
      const newInstructions = { ...specialInstructions };
      delete newInstructions[dishId];
      setSpecialInstructions(newInstructions);
    } else {
      // Sélectionner le plat
      setSelectedDishes([...selectedDishes, dishId]);
      
      // Initialiser la quantité
      setQuantities({
        ...quantities,
        [dishId]: 1
      });
    }
  };
  
  const handleQuantityChange = (dishId, value) => {
    const newValue = parseInt(value);
    if (newValue > 0) {
      setQuantities({
        ...quantities,
        [dishId]: newValue
      });
    }
  };
  
  const handleCustomizationChange = (dishId, optionName, value) => {
    setCustomizations({
      ...customizations,
      [dishId]: {
        ...(customizations[dishId] || {}),
        [optionName]: value
      }
    });
  };
  
  const handleSpecialInstructionsChange = (dishId, value) => {
    setSpecialInstructions({
      ...specialInstructions,
      [dishId]: value
    });
  };
  
  const calculateTotalPrice = () => {
    let total = 0;
    
    selectedDishes.forEach(dishId => {
      const dish = displayDishes.find(d => d._id === dishId);
      if (!dish) return;
      
      const quantity = quantities[dishId] || 1;
      
      // Prix de base
      let dishPrice = dish.basePrice * quantity;
      
      // Ajouter le prix des personnalisations
      if (customizations[dishId]) {
        Object.entries(customizations[dishId]).forEach(([optionName, selectedValue]) => {
          const option = dish.customizationOptions
            ?.find(opt => opt.name === optionName)
            ?.options.find(o => o.name === selectedValue);
            
          if (option && option.price) {
            dishPrice += option.price * quantity;
          }
        });
      }
      
      total += dishPrice;
    });
    
    return total.toFixed(2);
  };
  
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
  
      // ✅ Ajout du token dans les headers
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
    } finally {
      setLoading(false);
    }
  };
  
  
  // Pour le débogage - afficher les valeurs de eventTypes dans la console
  useEffect(() => {
    console.log('État de eventTypes:', eventTypes);
  }, [eventTypes]);
  
  // Condition de rendu modifiée pour éviter l'erreur
  if (loading && (!eventTypes || eventTypes.length === 0)) {
    return (
      <div className="event-customization-container">
        <div className="loading">
          <div className="loader"></div>
          <p>Chargement des options...</p>
        </div>
      </div>
    );
  }
  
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
  
  return (
    <div className="event-customization-container">
      <div className="event-customization-header">
        <h1>Personnalisation des plats pour votre événement</h1>
        <p>Créez un menu sur mesure pour votre événement spécial</p>
      </div>
      
      {/* Indicateur de progression */}
      <div className="progress-steps">
        <div className={`step ${activeStep >= 1 ? 'active' : ''} ${activeStep > 1 ? 'completed' : ''}`}>
          1
          <div className="step-tooltip">Détails de l'événement</div>
        </div>
        <div className={`step ${activeStep >= 2 ? 'active' : ''} ${activeStep > 2 ? 'completed' : ''}`}>
          2
          <div className="step-tooltip">Sélection des plats</div>
        </div>
        <div className={`step ${activeStep >= 3 ? 'active' : ''} ${activeStep > 3 ? 'completed' : ''}`}>
          3
          <div className="step-tooltip">Personnalisation</div>
        </div>
        <div className={`step ${activeStep >= 4 ? 'active' : ''}`}>
          4
          <div className="step-tooltip">Récapitulatif</div>
        </div>
      </div>
      
      <form onSubmit={handleSubmit} className="event-customization-form">
        {/* ÉTAPE 1: Détails de l'événement */}
        {activeStep === 1 && (
          <div className="form-section">
            <h2>1. Détails de l'événement</h2>
            
            <div className="form-group">
              <label htmlFor="eventType">Type d'événement</label>
              <select 
                id="eventType" 
                value={selectedEventType} 
                onChange={handleEventTypeChange}
                required
              >
                <option value="">Sélectionnez un type d'événement</option>
                {displayEventTypes.map(type => (
                  <option key={type._id} value={type.name}>
                    {type.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="form-group">
              <label htmlFor="eventDate">Date de l'événement</label>
              <input 
                type="date" 
                id="eventDate" 
                value={eventDate} 
                onChange={(e) => setEventDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="guestCount">Nombre d'invités</label>
              <input 
                type="number" 
                id="guestCount" 
                value={guestCount} 
                onChange={(e) => setGuestCount(parseInt(e.target.value))}
                min="1"
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="theme">Thème de l'événement</label>
              <input 
                type="text" 
                id="theme" 
                value={theme} 
                onChange={(e) => setTheme(e.target.value)}
                placeholder="Ex: Champêtre, Vintage, Moderne..."
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="specialRequirements">Exigences particulières</label>
              <textarea 
                id="specialRequirements" 
                value={specialRequirements} 
                onChange={(e) => setSpecialRequirements(e.target.value)}
                placeholder="Précisez toute exigence spécifique pour votre événement"
                rows="3"
              />
            </div>
            
            <div className="form-navigation">
              <button type="button" className="submit-button" onClick={goToNextStep}>
                Continuer à la sélection des plats
              </button>
            </div>
          </div>
        )}
        
        {/* ÉTAPE 2: Sélection des plats */}
        {activeStep === 2 && (
          <div className="form-section">
            <h2>2. Sélection des plats</h2>
            <p className="section-description">
              Sélectionnez les plats que vous souhaitez pour votre {selectedEventType}. 
              Cliquez sur un plat pour l'ajouter à votre sélection.
            </p>
            
            {loading ? (
              <div className="loading">Chargement des plats recommandés...</div>
            ) : displayDishes.length === 0 ? (
              <p>Aucun plat recommandé pour ce type d'événement</p>
            ) : (
              <div className="dishes-grid">
                {displayDishes.map(dish => (
                  <div 
                    key={dish._id} 
                    className={`dish-card ${selectedDishes.includes(dish._id) ? 'selected' : ''}`}
                    onClick={() => toggleDishSelection(dish._id)}
                  >
                    <div className="dish-image">
                      <img src={dish.image || '/placeholder-food.jpg'} alt={dish.name} />
                      {selectedDishes.includes(dish._id) && (
                        <div className="selected-overlay">
                          <span>✓</span>
                        </div>
                      )}
                    </div>
                    <div className="dish-info">
                      <h3>{dish.name}</h3>
                      <p className="dish-description">{dish.description}</p>
                      <p className="dish-price">À partir de {dish.basePrice}€</p>
                      <p className="dish-category">Catégorie: {dish.category}</p>
                      
                      {dish.allergens && dish.allergens.length > 0 && (
                        <div className="dish-allergens">
                          <small>Allergènes: {dish.allergens.join(', ')}</small>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            <div className="selected-dishes-summary">
              <p>
                <strong>Plats sélectionnés:</strong> {selectedDishes.length} 
                {selectedDishes.length > 0 && (
                  <span> - {selectedDishes.map(id => {
                    const dish = displayDishes.find(d => d._id === id);
                    return dish ? dish.name : '';
                  }).filter(Boolean).join(', ')}</span>
                )}
              </p>
            </div>
            
            <div className="form-navigation">
              <button type="button" className="secondary-button" onClick={goToPreviousStep}>
                Retour aux détails
              </button>
              <button type="button" className="submit-button" onClick={goToNextStep} disabled={selectedDishes.length === 0}>
                Personnaliser les plats
              </button>
            </div>
          </div>
        )}
        
        {/* ÉTAPE 3: Personnalisation des plats */}
        {activeStep === 3 && selectedDishes.length > 0 && (
          <div className="form-section">
            <h2>3. Personnalisation des plats sélectionnés</h2>
            <p className="section-description">
              Personnalisez chaque plat selon vos préférences et spécifiez les quantités souhaitées.
            </p>
            
            <div className="selected-dishes-container">
              {selectedDishes.map(dishId => {
                const dish = displayDishes.find(d => d._id === dishId);
                if (!dish) return null;
                
                return (
                  <div key={dish._id} className="selected-dish-customization">
                    <h3>{dish.name}</h3>
                    <p className="dish-base-price">Prix de base: {dish.basePrice}€</p>
                    
                    <div className="form-group">
                      <label htmlFor={`quantity-${dish._id}`}>Quantité</label>
                      <input 
                        type="number" 
                        id={`quantity-${dish._id}`} 
                        value={quantities[dishId] || 1} 
                        onChange={(e) => handleQuantityChange(dish._id, e.target.value)}
                        min="1"
                      />
                    </div>
                    
                    {dish.customizationOptions && dish.customizationOptions.map(option => (
                      <div key={option.name} className="form-group">
                        <label htmlFor={`${dish._id}-${option.name}`}>{option.name}</label>
                        <select 
                          id={`${dish._id}-${option.name}`}
                          value={customizations[dish._id]?.[option.name] || ''}
                          onChange={(e) => handleCustomizationChange(dish._id, option.name, e.target.value)}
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
                    
                    <div className="form-group">
                      <label htmlFor={`instructions-${dish._id}`}>Instructions spéciales</label>
                      <textarea 
                        id={`instructions-${dish._id}`}
                        value={specialInstructions[dish._id] || ''}
                        onChange={(e) => handleSpecialInstructionsChange(dish._id, e.target.value)}
                        placeholder="Instructions spéciales pour ce plat"
                        rows="2"
                      />
                    </div>
                    
                    <div className="dish-total">
                      <p>
                        <strong>Sous-total pour ce plat:</strong> {
                          (() => {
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
                            
                            return price.toFixed(2);
                          })()
                        }€
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
            
            <div className="form-navigation">
              <button type="button" className="secondary-button" onClick={goToPreviousStep}>
                Retour à la sélection
              </button>
              <button type="button" className="submit-button" onClick={goToNextStep}>
                Voir le récapitulatif
              </button>
            </div>
          </div>
        )}
        
        {/* ÉTAPE 4: Récapitulatif de la commande */}
        {activeStep === 4 && selectedDishes.length > 0 && (
          <div className="form-section order-summary">
            <h2>4. Récapitulatif de la commande</h2>
            <p className="section-description">
              Vérifiez les détails de votre commande avant de la valider.
            </p>
            
            <div className="summary-details">
              <div className="summary-section">
                <h3>Détails de l'événement</h3>
                <p><strong>Type d'événement:</strong> {selectedEventType}</p>
                <p><strong>Date:</strong> {eventDate ? new Date(eventDate).toLocaleDateString('fr-FR') : '-'}</p>
                <p><strong>Nombre d'invités:</strong> {guestCount}</p>
                {theme && <p><strong>Thème:</strong> {theme}</p>}
                {specialRequirements && (
                  <p><strong>Exigences particulières:</strong> {specialRequirements}</p>
                )}
              </div>
              
              <div className="summary-section">
                <h3>Plats sélectionnés</h3>
                <div className="selected-dishes-list">
                  {selectedDishes.map(dishId => {
                    const dish = displayDishes.find(d => d._id === dishId);
                    if (!dish) return null;
                    
                    const quantity = quantities[dishId] || 1;
                    
                    // Calculer le prix unitaire avec les personnalisations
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
                      <div key={dish._id} className="summary-dish-item">
                        <div className="summary-dish-name">
                          <strong>{dish.name}</strong> x {quantity}
                        </div>
                        <div className="summary-dish-price">{totalPrice.toFixed(2)}€</div>
                        
                        {/* Afficher les personnalisations sélectionnées */}
                        {customizations[dishId] && Object.entries(customizations[dishId]).length > 0 && (
                          <div className="summary-dish-customizations">
                            <small>Personnalisations:</small>
                            <ul>
                              {Object.entries(customizations[dishId]).map(([optionName, value]) => {
                                const option = dish.customizationOptions
                                  ?.find(opt => opt.name === optionName)
                                  ?.options.find(o => o.name === value);
                                
                                return (
                                  <li key={optionName}>
                                    {optionName}: {value}
                                    {option && option.price > 0 && ` (+${option.price}€)`}
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        )}
                        
                        {/* Afficher les instructions spéciales */}
                        {specialInstructions[dishId] && (
                          <div className="summary-dish-instructions">
                            <small>Instructions spéciales:</small>
                            <p>{specialInstructions[dishId]}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
              
              <div className="summary-total">
  <h3>Total de la commande</h3>
  <p className="total-price">
    <strong>Prix total estimé:</strong> {calculateTotalPrice()}€
  </p>
  <p className="note">
    <small>
      * Ce prix est une estimation et peut être ajusté en fonction des disponibilités et des coûts finaux.
    </small>
                </p>
              </div>
            </div>
            
            <div className="form-navigation">
              <button type="button" className="secondary-button" onClick={goToPreviousStep}>
                Retour à la personnalisation
              </button>
              <button type="submit" className="submit-button" disabled={loading}>
                {loading ? 'Traitement...' : 'Valider ma commande personnalisée'}
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};

export default EventCustomization;