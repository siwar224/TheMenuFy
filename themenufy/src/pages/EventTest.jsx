import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import PageLayout from "../components/PageLayout";

const EventManagement = () => {
  const [events, setEvents] = useState([]);
  const [dishes, setDishes] = useState([]);
  const [eventForm, setEventForm] = useState({
    type: '',
    date: '',
    guests: '',
    goal: '',
    location: '',
    duration: '',
    guestType: '',
    dietaryPreferences: [],
    theme: '',
    budget: '',
    guestsDetails: [],
    servicesRequested: [],
    dishes: [],
    specialRequests: ''
  });
  
  const [dishCustomizations, setDishCustomizations] = useState({});
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('events');
  const [searchTerm, setSearchTerm] = useState('');
  const [calculatedPrice, setCalculatedPrice] = useState(0);
  const [isFormExpanded, setIsFormExpanded] = useState(false);

  const token = localStorage.getItem('token');

  const colors = {
    primary: '#FA8072', // Salmon color
    primaryLight: 'rgba(250, 128, 114, 0.2)',
    primaryLighter: 'rgba(250, 128, 114, 0.1)',
    primaryDark: '#E06B5E',
    background: 'transparent', // Light gray background
    text: '#1e293b', // Dark slate for text
    lightText: '#64748b', // Slate gray for secondary text
    cardBg: '#ffffff', // White cards
    border: '#e2e8f0', // Light gray border
    success: '#10b981', // Emerald green
    error: '#ef4444', // Red
    warning: '#f59e0b' // Amber
  };


  const calculateTotalPrice = (guests, selectedDishes) => {
    if (!guests || !selectedDishes || selectedDishes.length === 0) return 0;
    
    const selectedDishesDetails = dishes.filter(dish => 
      selectedDishes.includes(dish._id)
    );
    
    const totalPricePerGuest = selectedDishesDetails.reduce(
      (sum, dish) => sum + (dish.pricePerGuest || 0), 0
    );
    
    return guests * totalPricePerGuest;
  };

  useEffect(() => {
    const price = calculateTotalPrice(
      Number(eventForm.guests) || 0,
      eventForm.dishes
    );
    setCalculatedPrice(price);
  }, [eventForm.guests, eventForm.dishes, dishes]);

  const fetchWithAuth = async (url, options = {}) => {
    setIsLoading(true);
    try {
      const response = await fetch(`http://localhost:5000/api${url}`, {
        ...options,
        headers: {
          ...options.headers,
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Request failed with status ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('API Error:', error);
      setMessage({ text: error.message, type: 'error' });
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const fetchEvents = async () => {
    try {
      const data = await fetchWithAuth('/eventRoutes/events?populate=dishes');
      setEvents(data);
      setMessage({ text: 'Événements récupérés avec succès', type: 'success' });
    } catch (error) {
      console.error('Fetch events error:', error);
    }
  };

  const fetchDishes = async () => {
    try {
      const data = await fetchWithAuth('/event-dishes');
      setDishes(data);
    } catch (error) {
      console.error('Fetch dishes error:', error);
    }
  };

  const createEvent = async () => {
    try {
      const eventData = {
        ...eventForm,
        guests: Number(eventForm.guests),
        duration: Number(eventForm.duration),
        budget: Number(eventForm.budget),
        price: calculatedPrice,
        dishes: eventForm.dishes.map(dishId => ({
          dish: dishId,
          customizations: dishCustomizations[dishId] || {
            excludedIngredients: [],
            specialRequests: '',
            quantity: eventForm.guests
          }
        }))
      };

      const response = await fetchWithAuth('/eventRoutes/events', {
        method: 'POST',
        body: JSON.stringify(eventData)
      });

      setEvents(prev => [...prev, response.event]);
      setMessage({ text: 'Événement créé avec succès', type: 'success' });
      resetForm();
      setActiveTab('events');
    } catch (error) {
      console.error('Create event error:', error);
    }
  };

  const updateEvent = async () => {
    try {
      const eventData = {
        ...eventForm,
        guests: Number(eventForm.guests),
        duration: Number(eventForm.duration),
        budget: Number(eventForm.budget),
        price: calculatedPrice,
        dishes: eventForm.dishes.map(dishId => ({
          dish: dishId,
          customizations: dishCustomizations[dishId] || {
            excludedIngredients: [],
            specialRequests: '',
            quantity: eventForm.guests
          }
        }))
      };

      const response = await fetchWithAuth(`/eventRoutes/events/${selectedEventId}`, {
        method: 'PUT',
        body: JSON.stringify(eventData)
      });

      setEvents(prev => prev.map(e => e._id === selectedEventId ? response.event : e));
      setMessage({ text: 'Événement mis à jour avec succès', type: 'success' });
      resetForm();
      setActiveTab('events');
    } catch (error) {
      console.error('Update event error:', error);
    }
  };

  const deleteEvent = async (id) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cet événement ?')) return;
    
    try {
      await fetchWithAuth(`/eventRoutes/events/${id}`, { method: 'DELETE' });
      setEvents(prev => prev.filter(e => e._id !== id));
      setMessage({ text: 'Événement supprimé', type: 'success' });
    } catch (error) {
      console.error('Delete event error:', error);
    }
  };

  const loadEventForEdit = async (event) => {
    try {
      if (!event.dishes || (event.dishes.length > 0 && typeof event.dishes[0] === 'string')) {
        event = await fetchWithAuth(`/eventRoutes/events/${event._id}?populate=dishes`);
      }

      setSelectedEventId(event._id);
      
      const customizations = {};
      const dishIds = [];
      
      event.dishes.forEach(item => {
        const dishId = item.dish._id || item.dish;
        dishIds.push(dishId);
        customizations[dishId] = item.customizations || {
          excludedIngredients: [],
          specialRequests: '',
          quantity: event.guests
        };
      });

      setEventForm({
        ...event,
        date: event.date.split('T')[0],
        dishes: dishIds
      });
      
      setDishCustomizations(customizations);
      setActiveTab('create');
      setCalculatedPrice(event.price || 0);
      setIsFormExpanded(true);
    } catch (error) {
      console.error('Load event for edit error:', error);
    }
  };

  const resetForm = () => {
    setSelectedEventId(null);
    setEventForm({
      type: '',
      date: '',
      guests: '',
      goal: '',
      location: '',
      duration: '',
      guestType: '',
      dietaryPreferences: [],
      theme: '',
      budget: '',
      guestsDetails: [],
      servicesRequested: [],
      dishes: [],
      specialRequests: ''
    });
    setDishCustomizations({});
    setCalculatedPrice(0);
    setIsFormExpanded(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEventForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleDishSelection = (dishId, isSelected) => {
    setEventForm(prev => ({
      ...prev,
      dishes: isSelected
        ? [...prev.dishes, dishId]
        : prev.dishes.filter(id => id !== dishId)
    }));

    if (!isSelected) {
      setDishCustomizations(prev => {
        const newCustomizations = {...prev};
        delete newCustomizations[dishId];
        return newCustomizations;
      });
    } else {
      setDishCustomizations(prev => ({
        ...prev,
        [dishId]: {
          ...prev[dishId],
          quantity: eventForm.guests
        }
      }));
    }
  };

  const handleCustomizationChange = (dishId, field, value) => {
    setDishCustomizations(prev => ({
      ...prev,
      [dishId]: {
        ...prev[dishId],
        [field]: field === 'quantity' 
          ? Math.max(1, parseInt(value) || eventForm.guests)
          : value
      }
    }));
  };

  const filteredEvents = events.filter(event => 
    event.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (event.theme && event.theme.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (event.location && event.location.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  useEffect(() => {
    if (eventForm.guests > 0) {
      const updatedCustomizations = {...dishCustomizations};
      let needsUpdate = false;

      for (const dishId in updatedCustomizations) {
        if (!updatedCustomizations[dishId].quantity || 
            updatedCustomizations[dishId].quantity === eventForm.guests) {
          updatedCustomizations[dishId].quantity = Number(eventForm.guests);
          needsUpdate = true;
        }
      }

      if (needsUpdate) {
        setDishCustomizations(updatedCustomizations);
      }
    }
  }, [eventForm.guests]);

  useEffect(() => {
    if (token) {
      fetchEvents();
      fetchDishes();
    }
  }, [token]);

  return (
   <PageLayout>
      <div className="min-h-screen" style={{ backgroundColor: colors.background }}>
        <motion.div 
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <header className="mb-8 text-center">
            <motion.h1 
              className="text-4xl font-bold mb-4"
              style={{ color: colors.primary }}
              initial={{ y: -20 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.5 }}
            >
              Gestion des Événements
            </motion.h1>
            <p className="text-lg" style={{ color: colors.lightText }}>
              Créez et gérez vos événements avec personnalisation des plats
            </p>
          </header>

          <AnimatePresence>
            {message.text && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={`p-4 mb-6 rounded-lg shadow-md ${
                  message.type === 'error' 
                    ? 'bg-red-100 text-red-700 border-l-4 border-red-500' 
                    : 'bg-green-100 text-green-700 border-l-4 border-green-500'
                }`}
              >
                {message.text}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex flex-wrap border-b border-gray-200 mb-8">
            <motion.button
              whileHover={{ scale: 1.05, backgroundColor: colors.primaryLight }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveTab('events')}
              className={`py-3 px-6 font-medium rounded-t-lg mr-2 transition-colors ${
                activeTab === 'events' 
                  ? 'text-white bg-primary shadow-md' 
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
              style={{
                backgroundColor: activeTab === 'events' ? colors.primary : 'transparent',
                color: activeTab === 'events' ? 'white' : colors.text
              }}
            >
              Événements
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05, backgroundColor: colors.primaryLight }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                resetForm();
                setActiveTab('create');
              }}
              className={`py-3 px-6 font-medium rounded-t-lg mr-2 transition-colors ${
                activeTab === 'create' 
                  ? 'text-white bg-primary shadow-md' 
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
              style={{
                backgroundColor: activeTab === 'create' ? colors.primary : 'transparent',
                color: activeTab === 'create' ? 'white' : colors.text
              }}
            >
              {selectedEventId ? 'Modifier Événement' : 'Créer Événement'}
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05, backgroundColor: colors.primaryLight }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveTab('dishes')}
              className={`py-3 px-6 font-medium rounded-t-lg transition-colors ${
                activeTab === 'dishes' 
                  ? 'text-white bg-primary shadow-md' 
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
              style={{
                backgroundColor: activeTab === 'dishes' ? colors.primary : 'transparent',
                color: activeTab === 'dishes' ? 'white' : colors.text
              }}
            >
              Plats
            </motion.button>
          </div>

          {isLoading && (
            <div className="flex justify-center my-12">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="rounded-full h-12 w-12 border-t-2 border-b-2"
                style={{ borderColor: colors.primary }}
              ></motion.div>
            </div>
          )}

{activeTab === 'events' && (
  <motion.div 
    initial={{ opacity: 0 }} 
    animate={{ opacity: 1 }} 
    transition={{ duration: 0.3 }}
    className="p-4 md:p-8"
  >
    <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
      <h2 className="text-2xl font-semibold text-white">
        Vos Événements
      </h2>
      <div className="relative w-full md:w-96">
        <input
          type="text"
          placeholder="Rechercher..."
          className="w-full pl-10 pr-4 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-offset-2 bg-white/10 border-white/20 text-white placeholder-white/50"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <svg 
          className="absolute left-3 top-2.5 h-5 w-5 text-white/70" 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      </div>
    </div>

    {filteredEvents.length > 0 ? (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredEvents.map((event) => (
          <motion.div
            key={event._id}
            whileHover={{ y: -5 }}
            className="relative flex flex-col rounded-xl shadow-md overflow-hidden transition-all cursor-pointer backdrop-blur-md bg-white/10"
          >
            <div className="h-48 w-full overflow-hidden bg-gradient-to-r from-primary/30 to-secondary/30">
              {event.imageUrl && (
                <img
                  src={event.imageUrl}
                  alt={event.type}
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                />
              )}
            </div>

            <div className="p-4 flex flex-col flex-grow">
              <div className="flex-grow">
                <div className="flex justify-between items-start mb-2">
                  <h2 className="text-xl font-bold text-white">
                    {event.type}
                  </h2>
                  <span className="text-sm font-bold text-primary">
                    {new Intl.NumberFormat('fr-FR', { 
                      style: 'currency', 
                      currency: 'EUR' 
                    }).format(event.price || 0)}
                  </span>
                </div>

                {event.theme && (
                  <span className="inline-block mb-3 px-2 py-1 rounded-full text-xs font-medium bg-primary/20 text-primary">
                    {event.theme}
                  </span>
                )}

                <div className="space-y-2 mt-3">
                  <div className="flex items-center text-sm text-gray-300">
                    <svg className="w-4 h-4 mr-2 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    </svg>
                    {event.location}
                  </div>

                  <div className="flex items-center text-sm text-gray-300">
                    <svg className="w-4 h-4 mr-2 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                    {event.guests} invités • {event.guestType}
                  </div>

                  <div className="flex items-center text-sm text-gray-300">
                    <svg className="w-4 h-4 mr-2 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Durée : {event.duration} min
                  </div>
                </div>

                {event.dishes && event.dishes.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-white/10">
                    <div className="flex items-center text-sm text-gray-300">
                      <svg className="w-4 h-4 mr-2 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                      </svg>
                      {event.dishes.length} plats sélectionnés
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-between items-center mt-6 pt-4 border-t border-white/10">
                <span className="text-sm text-gray-300">
                  {new Date(event.date).toLocaleDateString('fr-FR')}
                </span>
                <div className="flex space-x-2">
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      loadEventForEdit(event);
                    }}
                    className="px-3 py-1 text-xs rounded-lg border border-primary text-primary hover:bg-primary/10 transition-colors"
                  >
                    Modifier
                  </button>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteEvent(event._id);
                    }}
                    className="px-3 py-1 text-xs rounded-lg border border-red-500 text-red-500 hover:bg-red-500/10 transition-colors"
                  >
                    Supprimer
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    ) : (
      <div className="p-8 text-center rounded-xl backdrop-blur-md bg-white/10">
        <svg 
          className="mx-auto h-12 w-12 text-gray-400" 
          fill="none" 
          viewBox="0 0 24 24" 
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <h3 className="mt-2 text-lg font-medium text-white">
          Aucun événement trouvé
        </h3>
        <p className="mt-1 text-gray-300">
          Créez votre premier événement pour commencer
        </p>
        <button
          onClick={() => {
            resetForm();
            setActiveTab('create');
          }}
          className="mt-4 px-6 py-2 rounded-lg text-white font-medium bg-primary hover:bg-primary/80 transition-colors"
        >
          Créer un événement
        </button>
      </div>
    )}
  </motion.div>
)}
          
          
          {activeTab === 'create' && (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    transition={{ duration: 0.3 }}
    className="rounded-xl overflow-hidden backdrop-blur-md bg-white/10 border border-white/20"
  >
    <div 
      className="h-2 w-full"
      style={{ backgroundColor: colors.primary }}
    ></div>
    
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6 text-white">
        {selectedEventId ? 'Modifier Événement' : 'Créer un Nouvel Événement'}
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Type d'événement */}
        <div>
          <label className="block text-sm font-medium mb-1 text-white">
            Type d'événement*
          </label>
          <input
            type="text"
            name="type"
            value={eventForm.type}
            onChange={handleInputChange}
            className="w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white/5 border-white/20 text-white placeholder-white/50"
            placeholder="e.g., Mariage, Anniversaire"
            required
          />
        </div>

        {/* Date */}
        <div>
          <label className="block text-sm font-medium mb-1 text-white">
            Date*
          </label>
          <input
            type="date"
            name="date"
            value={eventForm.date}
            onChange={handleInputChange}
            className="w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white/5 border-white/20 text-white"
            required
            min={new Date().toISOString().split('T')[0]}
          />
        </div>

        {/* Nombre d'invités */}
        <div>
          <label className="block text-sm font-medium mb-1 text-white">
            Nombre d'invités*
          </label>
          <input
            type="number"
            name="guests"
            value={eventForm.guests}
            onChange={handleInputChange}
            className="w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white/5 border-white/20 text-white"
            min="1"
            required
          />
        </div>

        {/* Thème */}
        <div>
          <label className="block text-sm font-medium mb-1 text-white">
            Thème
          </label>
          <input
            type="text"
            name="theme"
            value={eventForm.theme}
            onChange={handleInputChange}
            className="w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white/5 border-white/20 text-white placeholder-white/50"
            placeholder="e.g., Tropical, Vintage"
          />
        </div>

        {/* Lieu */}
        <div>
          <label className="block text-sm font-medium mb-1 text-white">
            Lieu*
          </label>
          <input
            type="text"
            name="location"
            value={eventForm.location}
            onChange={handleInputChange}
            className="w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white/5 border-white/20 text-white placeholder-white/50"
            placeholder="Adresse du lieu"
            required
          />
        </div>

        {/* Budget */}
        <div>
          <label className="block text-sm font-medium mb-1 text-white">
            Budget (€)
          </label>
          <input
            type="number"
            name="budget"
            value={eventForm.budget}
            onChange={handleInputChange}
            className="w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white/5 border-white/20 text-white"
            min="0"
          />
        </div>

        <div className="mb-4">
  <label className="block text-sm font-medium mb-2 text-white/80">
    Type d'invité*
  </label>
  <div className="relative">
    <select
      name="guestType"
      value={eventForm.guestType}
      onChange={handleInputChange}
      className="w-full px-4 py-2.5 rounded-lg border-2 focus:outline-none focus:ring-2 focus:ring-primary/70 bg-transparent border-white/20 text-white backdrop-blur-sm transition-all appearance-none"
      required
    >
      <option value="" disabled hidden className="bg-transparent text-white/50">
        Sélectionnez...
      </option>
      <option value="Adultes" className="bg-black/80 text-white">
        Adultes
      </option>
      <option value="Enfants" className="bg-black/80 text-white">
        Enfants
      </option>
      <option value="Mixte" className="bg-black/80 text-white">
        Mixte
      </option>
    </select>
    <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
      <svg 
        className="w-5 h-5 text-white/50" 
        fill="none" 
        stroke="currentColor" 
        viewBox="0 0 24 24"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
      </svg>
    </div>
  </div>
</div>

       {/* Préférences alimentaires */}
<div>
  <label className="block text-sm font-medium mb-2 text-white">
    Préférences alimentaires
  </label>
  <div className="flex flex-wrap gap-2">
    {['Vegan', 'Sans gluten', 'Halal', 'Kasher'].map((pref) => {
      const value = pref === 'Sans gluten' ? 'Gluten-Free' : pref;
      return (
        <label 
          key={value}
          className={`inline-flex items-center px-3 py-2 rounded-full text-sm font-medium cursor-pointer transition-colors ${
            eventForm.dietaryPreferences.includes(value)
              ? 'bg-primary text-white'
              : 'bg-white/10 text-white hover:bg-white/20'
          }`}
        >
          <input
            type="checkbox"
            name="dietaryPreferences"
            value={value}
            checked={eventForm.dietaryPreferences.includes(value)}
            onChange={(e) => {
              const { value } = e.target;
              setEventForm(prev => ({
                ...prev,
                dietaryPreferences: e.target.checked
                  ? [...prev.dietaryPreferences, value]
                  : prev.dietaryPreferences.filter(v => v !== value)
              }));
            }}
            className="hidden"
          />
          {pref}
        </label>
      );
    })}
  </div>
</div>

{/* Services demandés */}
<div className="mt-4">
  <label className="block text-sm font-medium mb-2 text-white">
    Services demandés
  </label>
  <div className="grid grid-cols-2 gap-2">
    {['Décoration', 'Serveurs', 'Livraison', 'Animation'].map((service) => (
      <label
        key={service}
        className={`flex items-center p-3 rounded-lg border cursor-pointer transition-colors ${
          eventForm.servicesRequested.includes(service)
            ? 'border-primary bg-primary/20 text-white'
            : 'border-white/20 bg-white/5 text-white hover:border-white/30'
        }`}
      >
        <input
          type="checkbox"
          name="servicesRequested"
          value={service}
          checked={eventForm.servicesRequested.includes(service)}
          onChange={(e) => {
            const { value } = e.target;
            setEventForm(prev => ({
              ...prev,
              servicesRequested: e.target.checked
                ? [...prev.servicesRequested, value]
                : prev.servicesRequested.filter(v => v !== value)
            }));
          }}
          className="mr-2 rounded border-white/20 focus:ring-primary/50 bg-white/5"
        />
        {service}
      </label>
    ))}
  </div>
</div>

        {/* Requêtes spéciales */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium mb-1 text-white">
            Requêtes spéciales
          </label>
          <textarea
            name="specialRequests"
            value={eventForm.specialRequests}
            onChange={handleInputChange}
            className="w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white/5 border-white/20 text-white placeholder-white/50"
            placeholder="e.g., Besoin d'un interprète"
            rows="2"
          ></textarea>
        </div>
      </div>

      {/* Sélection des plats */}
      <div className="mt-8">
        <label className="block text-sm font-medium mb-2 text-white">
          Sélectionnez les plats*
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {dishes.map(dish => (
            <motion.div
              key={dish._id}
              whileHover={{ scale: 1.03 }}
              className={`p-4 rounded-lg border cursor-pointer transition-all backdrop-blur-sm ${
                eventForm.dishes.includes(dish._id) 
                  ? 'border-2 border-primary bg-primary/10'
                  : 'border-white/20 bg-white/5 hover:border-white/30'
              }`}
              onClick={() => handleDishSelection(dish._id, !eventForm.dishes.includes(dish._id))}
            >
              <div className="flex items-start">
                <div className={`h-5 w-5 rounded mt-1 flex-shrink-0 border mr-3 flex items-center justify-center transition-colors ${
                  eventForm.dishes.includes(dish._id) 
                    ? 'bg-primary border-primary'
                    : 'border-white/30'
                }`}>
                  {eventForm.dishes.includes(dish._id) && (
                    <svg className="h-3 w-3 text-white" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                </div>
                <div>
                  <h4 className="font-medium text-white">
                    {dish.name}
                  </h4>
                  <p className="text-sm mt-1 text-white/70">
                    {dish.description}
                  </p>
                  <div className="mt-2">
                    <span className="font-medium text-primary">
                      {new Intl.NumberFormat('fr-FR', { 
                        style: 'currency', 
                        currency: 'EUR' 
                      }).format(dish.pricePerGuest)}
                    </span>
                    <span className="text-sm ml-1 text-white/70">
                      par invité
                    </span>
                  </div>
                  {dish.ingredients && dish.ingredients.length > 0 && (
                    <div className="mt-1 text-xs text-white/50">
                      Ingrédients: {dish.ingredients.join(', ')}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Prix estimé */}
      <motion.div 
        className="mt-6 p-4 rounded-lg border border-primary/30 bg-primary/10"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <div className="flex justify-between items-center">
          <span className="font-medium text-white">
            Prix estimé:
          </span>
          <span className="text-2xl font-bold text-primary">
            {new Intl.NumberFormat('fr-FR', { 
              style: 'currency', 
              currency: 'EUR' 
            }).format(calculatedPrice)}
          </span>
        </div>
        {eventForm.guests > 0 && eventForm.dishes.length > 0 && (
          <div className="mt-2 text-sm text-white/70">
            Calcul: {eventForm.guests} invités × (
            {eventForm.dishes.map((dishId, index) => {
              const dish = dishes.find(d => d._id === dishId);
              return dish ? (
                <span key={dishId}>
                  {index > 0 && ' + '}
                  {new Intl.NumberFormat('fr-FR', { 
                    style: 'currency', 
                    currency: 'EUR' 
                  }).format(dish.pricePerGuest)}
                </span>
              ) : null;
            })}
            )
          </div>
        )}
      </motion.div>

      {/* Personnalisation des plats */}
      {eventForm.dishes.length > 0 && (
  <motion.div 
    className="mt-8 space-y-6"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    transition={{ delay: 0.3 }}
  >
    <h3 className="text-lg font-medium text-white">
      Personnalisation des plats
    </h3>
    
    {eventForm.dishes.map(dishId => {
      const dish = dishes.find(d => d._id === dishId);
      if (!dish) return null;
      
      const custom = dishCustomizations[dishId] || {
        excludedIngredients: [],
        specialRequests: '',
        quantity: eventForm.guests
      };

      return (
        <motion.div 
          key={dishId} 
          className="p-4 border rounded-lg border-primary/20 bg-primary/10"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 300 }}
        >
          <h4 className="font-medium flex items-center text-white">
            <svg 
              className="w-5 h-5 mr-2 text-primary" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            {dish.name}
          </h4>
          
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1 text-white">
                Quantité
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="1"
                  value={custom.quantity}
                  onChange={(e) => handleCustomizationChange(
                    dishId, 
                    'quantity', 
                    e.target.value
                  )}
                  className="w-full pl-3 pr-8 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white/5 border-white/20 text-white"
                />
                <span className="absolute right-3 top-2 text-sm text-white/70">
                  unités
                </span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1 text-white">
                Requêtes spéciales
              </label>
              <input
                type="text"
                value={custom.specialRequests}
                onChange={(e) => handleCustomizationChange(
                  dishId, 
                  'specialRequests', 
                  e.target.value
                )}
                className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white/5 border-white/20 text-white placeholder-white/50"
                placeholder="Sans gluten, etc."
              />
            </div>

            {dish.ingredients && dish.ingredients.length > 0 && (
              <div>
                <label className="block text-sm font-medium mb-1 text-white">
                  Exclure des ingrédients
                </label>
                <select
                  multiple
                  value={custom.excludedIngredients}
                  onChange={(e) => handleCustomizationChange(
                    dishId,
                    'excludedIngredients',
                    Array.from(e.target.selectedOptions, option => option.value)
                  )}
                  className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white/5 border-white/20 text-white"
                >
                  {dish.ingredients.map(ing => (
                    <option key={ing} value={ing} className="bg-gray-800">{ing}</option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </motion.div>
      );
    })}
  </motion.div>
)}

      {/* Boutons d'action */}
      <div className="mt-8 flex justify-end space-x-3">
        {selectedEventId && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              resetForm();
              setActiveTab('events');
            }}
            className="px-6 py-2 rounded-lg font-medium border border-white/20 hover:border-white/30 bg-transparent text-white hover:bg-white/5 transition-colors"
          >
            Annuler
          </motion.button>
        )}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={selectedEventId ? updateEvent : createEvent}
          disabled={!eventForm.type || !eventForm.date || !eventForm.guests || !eventForm.location || eventForm.dishes.length === 0}
          className={`px-6 py-2 rounded-lg font-medium flex items-center transition-colors ${
            !eventForm.type || !eventForm.date || !eventForm.guests || !eventForm.location || eventForm.dishes.length === 0
              ? 'bg-white/10 text-white/50 cursor-not-allowed'
              : 'bg-primary hover:bg-primary/90 text-white'
          }`}
        >
          {selectedEventId ? 'Mettre à jour' : 'Créer Événement'}
          <svg 
            className="w-5 h-5 ml-2" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
        </motion.button>
      </div>
    </div>
  </motion.div>
)}

          {activeTab === 'dishes' && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              transition={{ duration: 0.3 }}
            >
              <h2 className="text-2xl font-bold mb-6" style={{ color: colors.text }}>
                Plats Disponibles
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {dishes.map(dish => (
                  <motion.div
                    key={dish._id}
                    whileHover={{ y: -5 }}
                    className="rounded-xl shadow-md overflow-hidden border"
                    style={{ 
                      backgroundColor: colors.cardBg,
                      borderColor: colors.border
                    }}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 300 }}
                  >
                    <div 
                      className="h-48 bg-cover bg-center"
                      style={{ 
                        backgroundImage: dish.imageUrl 
                          ? `url(${dish.imageUrl})` 
                          : `linear-gradient(to right, ${colors.primary}, ${colors.primaryLight})`
                      }}
                    ></div>
                    <div className="p-6">
                      <h3 className="text-xl font-bold mb-2" style={{ color: colors.text }}>
                        {dish.name}
                      </h3>
                      <p className="mb-4" style={{ color: colors.lightText }}>
                        {dish.description}
                      </p>
                      
                      <div className="space-y-3">
                        <div className="flex items-center">
                          <svg 
                            className="w-5 h-5 mr-2" 
                            style={{ color: colors.primary }} 
                            fill="none" 
                            stroke="currentColor" 
                            viewBox="0 0 24 24"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span style={{ color: colors.text }}>
                            {new Intl.NumberFormat('fr-FR', { 
                              style: 'currency', 
                              currency: 'EUR' 
                            }).format(dish.pricePerGuest)} par invité
                          </span>
                        </div>
                        {dish.theme && (
                          <div className="flex items-center">
                            <svg 
                              className="w-5 h-5 mr-2" 
                              style={{ color: colors.primary }} 
                              fill="none" 
                              stroke="currentColor" 
                              viewBox="0 0 24 24"
                            >
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
                            </svg>
                            <span style={{ color: colors.text }}>
                              Thème: {dish.theme}
                            </span>
                          </div>
                        )}
                        {dish.ingredients && dish.ingredients.length > 0 && (
                          <div>
                            <div className="font-medium mb-1" style={{ color: colors.text }}>
                              Ingrédients:
                            </div>
                            <div className="flex flex-wrap gap-1">
                              {dish.ingredients.map(ingredient => (
                                <span 
                                  key={ingredient} 
                                  className="px-2 py-1 rounded-full text-xs"
                                  style={{ 
                                    backgroundColor: colors.primaryLight,
                                    color: colors.primaryDark
                                  }}
                                >
                                  {ingredient}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>
    </PageLayout>
  );
};

export default EventManagement;