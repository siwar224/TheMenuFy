import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import PageLayout from '../components/PageLayout'; 

const AjouterDish = () => {
  // Couleurs inspirées de la palette de la page de référence
  const colors = {
    primary: '#FF6B6B',       // Coral red
    secondary: '#4ECDC4',     // Teal
    accent: '#FFE66D',        // Yellow
    dark: '#292F36',          // Dark slate
    light: '#F7FFF7',         // Off-white
    background: 'transparent',// Light background
    warning: '#FF9F1C',       // Orange
    success: '#2EC4B6'        // Green-teal
  };

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    image: '',
    basePrice: '',
    allergens: [],
    recommendedForEvents: [],
    customizationOptions: [],
    isActive: true,
  });

  const [newAllergen, setNewAllergen] = useState('');
  const [newEvent, setNewEvent] = useState('');
  const [customOption, setCustomOption] = useState({ name: '', options: [{ name: '', price: 0 }] });
  const [activeSection, setActiveSection] = useState('basic');
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');

  // Récupérer le profil de l'utilisateur lors du chargement du composant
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
      } catch (err) {
        setError(err.message);
      }
    };
    
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const addAllergen = () => {
    if (newAllergen) {
      setFormData(prev => ({
        ...prev,
        allergens: [...prev.allergens, newAllergen]
      }));
      setNewAllergen('');
    }
  };

  const addEvent = () => {
    if (newEvent) {
      setFormData(prev => ({
        ...prev,
        recommendedForEvents: [...prev.recommendedForEvents, newEvent]
      }));
      setNewEvent('');
    }
  };

  const addCustomizationOption = () => {
    if (customOption.name && customOption.options.some(opt => opt.name)) {
      setFormData(prev => ({
        ...prev,
        customizationOptions: [...prev.customizationOptions, customOption]
      }));
      setCustomOption({ name: '', options: [{ name: '', price: 0 }] });
    } else {
      alert("Veuillez remplir le nom de l'option et au moins un choix");
    }
  };

  const handleOptionChange = (index, field, value) => {
    const updatedOptions = [...customOption.options];
    updatedOptions[index][field] = value;
    setCustomOption({ ...customOption, options: updatedOptions });
  };

  const addOptionField = () => {
    setCustomOption(prev => ({
      ...prev,
      options: [...prev.options, { name: '', price: 0 }]
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Vérifications côté client
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
        alert('Seuls les formats JPEG, PNG et WEBP sont acceptés');
        return;
    }

    if (file.size > 5 * 1024 * 1024) { // 5MB
        alert('La taille maximale est de 5MB');
        return;
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', 'cover'); // Important: doit correspondre à ce que attend le backend

    axios.post('http://localhost:5000/api/upload/image', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
    })
    .then(response => {
        if (response.data.url) {
            setFormData(prev => ({
                ...prev,
                image: response.data.url // Utilisez l'URL retournée par Cloudinary
            }));
            toast.success('Image téléchargée avec succès');
        } else {
            throw new Error('Réponse inattendue du serveur');
        }
    })
    .catch(error => {
        console.error('Erreur détaillée:', {
            error: error.response?.data,
            status: error.response?.status
        });
        toast.error(`Échec du téléchargement: ${error.response?.data?.error || error.message}`);
    });
};

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.description || !formData.basePrice) {
      alert("Veuillez remplir tous les champs obligatoires");
      return;
    }
    
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Vous devez être connecté pour ajouter un plat");
      }
      
      const response = await axios.post(
        'http://localhost:5000/api/dishes',
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      alert("Plat ajouté avec succès !");
      console.log(response.data);
      // Redirection ou réinitialisation du formulaire
      setFormData({
        name: '',
        description: '',
        category: '',
        image: '',
        basePrice: '',
        allergens: [],
        recommendedForEvents: [],
        customizationOptions: [],
        isActive: true,
      });
      setActiveSection('basic');
    } catch (error) {
      console.error("Erreur :", error.response?.data || error);
      alert(`Erreur lors de l'ajout du plat: ${error.response?.data?.message || error.message}`);
    } finally {
      setLoading(false);
    }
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
          Ajouter un Plat
        </motion.h1>
        <motion.p 
          className="text-gray-400"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          Remplissez les informations pour ajouter un nouveau plat au menu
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
          {['basic', 'allergens', 'customization'].map((section) => {
            const sectionNames = {
              'basic': 'Infos',
              'allergens': 'Allergènes',
              'customization': 'Personnalisation'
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
                  {section === 'allergens' && (
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                  )}
                  {section === 'customization' && (
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 4a2 2 0 114 0v1a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-1a2 2 0 100 4h1a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-1a2 2 0 10-4 0v1a1 1 0 01-1 1H7a1 1 0 01-1-1v-3a1 1 0 00-1-1H4a2 2 0 110-4h1a1 1 0 001-1V7a1 1 0 011-1h3a1 1 0 001-1V4z" />
                    </svg>
                  )}
                  {sectionNames[section]}
                </span>
              </button>
            );
          })}
        </div>
      </motion.div>

      {error && (
        <div className="mb-4 p-3 bg-red-500/20 border border-red-500/30 rounded-lg text-white">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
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
                Nom du Plat
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full p-3 rounded-xl bg-white/10 text-white border border-white/20 placeholder-white/50 focus:ring-2 focus:ring-[#FA8072]/50 focus:outline-none transition-all hover:border-white/40"
                placeholder="Nom du plat"
                required
              />
            </div>

            {/* Category */}
            <div className="space-y-2">
              <label htmlFor="category" className="block text-sm font-medium text-white/80 flex items-center">
                <svg className="w-4 h-4 mr-2 text-[#FA8072]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                </svg>
                Catégorie
              </label>
              <input
                type="text"
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full p-3 rounded-xl bg-white/10 text-white border border-white/20 placeholder-white/50 focus:ring-2 focus:ring-[#FA8072]/50 focus:outline-none transition-all hover:border-white/40"
                placeholder="Entrée, Plat principal, Dessert..."
                required
              />
            </div>

            {/* Price */}
            <div className="space-y-2">
              <label htmlFor="basePrice" className="block text-sm font-medium text-white/80 flex items-center">
                <svg className="w-4 h-4 mr-2 text-[#FA8072]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Prix de base
              </label>
              <div className="relative">
                <input
                  type="number"
                  id="basePrice"
                  name="basePrice"
                  value={formData.basePrice}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl bg-white/10 text-white border border-white/20 placeholder-white/50 focus:ring-2 focus:ring-[#FA8072]/50 focus:outline-none transition-all hover:border-white/40 pl-10"
                  placeholder="0.00"
                  step="0.01"
                  required
                />
                <div className="absolute left-3 top-3 text-[#FA8072]/60">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Image Upload */}
            <div className="space-y-2">
              <label htmlFor="image" className="block text-sm font-medium text-white/80 flex items-center">
                <svg className="w-4 h-4 mr-2 text-[#FA8072]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Image
              </label>
              <div className="flex flex-col space-y-2">
                <input
                  type="file"
                  id="imageUpload"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="w-full p-2 rounded-xl bg-white/10 text-white file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-[#FA8072] file:text-white hover:file:bg-[#E57373] transition-all"
                />
                {formData.image && (
                  <div className="relative mt-2 inline-block">
                    <img 
                      src={formData.image} 
                      alt="Aperçu du plat" 
                      className="h-20 w-auto rounded object-cover" 
                    />
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, image: '' }))}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                )}
              </div>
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
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="4"
                className="w-full p-3 rounded-xl bg-white/10 text-white border border-white/20 placeholder-white/50 focus:ring-2 focus:ring-[#FA8072]/50 focus:outline-none transition-all hover:border-white/40"
                placeholder="Décrivez le plat..."
                required
              />
            </div>
          </motion.div>
        )}

        {/* Allergens Section */}
        {activeSection === 'allergens' && (
          <motion.div 
            className="grid md:grid-cols-2 gap-6 p-6 rounded-2xl bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-lg border border-white/10"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            {/* Allergens */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white/90 flex items-center">
                <svg className="w-5 h-5 mr-2 text-[#FA8072]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                Allergènes
              </h3>
              
              <div className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newAllergen}
                    onChange={(e) => setNewAllergen(e.target.value)}
                    className="flex-1 p-3 rounded-xl bg-white/10 text-white border border-white/20 placeholder-white/50 focus:ring-2 focus:ring-[#FA8072]/50 focus:outline-none transition-all hover:border-white/40"
                    placeholder="Ajouter un allergène"
                  />
                  <motion.button
                    type="button"
                    onClick={addAllergen}
                    className="px-4 py-3 rounded-xl bg-[#FA8072] hover:bg-[#E57373] text-white transition-colors"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                  </motion.button>
                </div>
                
                {formData.allergens.length > 0 ? (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.allergens.map((allergen, index) => (
                      <motion.div
                        key={index}
                        className="px-3 py-1.5 rounded-full bg-white/10 text-white text-sm flex items-center"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.05 }}
                      >
                        {allergen}
                        <button
                          type="button"
                          onClick={() => {
                            setFormData(prev => ({
                              ...prev,
                              allergens: prev.allergens.filter((_, i) => i !== index)
                            }));
                          }}
                          className="ml-2 text-[#FA8072] hover:text-white"
                        >
                          ×
                        </button>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-white/5 border border-dashed border-white/10 text-center">
                    <p className="text-white/60">Aucun allergène ajouté</p>
                  </div>
                )}
              </div>
            </div>

            {/* Recommended for Events */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white/90 flex items-center">
                <svg className="w-5 h-5 mr-2 text-[#FA8072]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Recommandé pour
              </h3>
              
              <div className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newEvent}
                    onChange={(e) => setNewEvent(e.target.value)}
                    className="flex-1 p-3 rounded-xl bg-white/10 text-white border border-white/20 placeholder-white/50 focus:ring-2 focus:ring-[#FA8072]/50 focus:outline-none transition-all hover:border-white/40"
                    placeholder="Type d'événement"
                  />
                  <motion.button
                    type="button"
                    onClick={addEvent}
                    className="px-4 py-3 rounded-xl bg-[#FA8072] hover:bg-[#E57373] text-white transition-colors"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                  </motion.button>
                </div>
                
                {formData.recommendedForEvents.length > 0 ? (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.recommendedForEvents.map((event, index) => (
                      <motion.div
                        key={index}
                        className="px-3 py-1.5 rounded-full bg-white/10 text-white text-sm flex items-center"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.05 }}
                      >
                        {event}
                        <button
                          type="button"
                          onClick={() => {
                            setFormData(prev => ({
                              ...prev,
                              recommendedForEvents: prev.recommendedForEvents.filter((_, i) => i !== index)
                            }));
                          }}
                          className="ml-2 text-[#FA8072] hover:text-white"
                        >
                          ×
                        </button>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-white/5 border border-dashed border-white/10 text-center">
                    <p className="text-white/60">Aucun événement ajouté</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}


        {/* Customization Section */}
        {activeSection === 'customization' && (
          <motion.div 
            className="p-6 rounded-2xl bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-lg border border-white/10"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-medium text-white/90 flex items-center">
                <svg className="w-5 h-5 mr-2 text-[#FA8072]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 4a2 2 0 114 0v1a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-1a2 2 0 100 4h1a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-1a2 2 0 10-4 0v1a1 1 0 01-1 1H7a1 1 0 01-1-1v-3a1 1 0 00-1-1H4a2 2 0 110-4h1a1 1 0 001-1V7a1 1 0 011-1h3a1 1 0 001-1V4z" />
                </svg>
                Options de personnalisation
              </h3>
              <motion.button
                type="button"
                onClick={addCustomizationOption}
                className="flex items-center px-4 py-2 rounded-lg transition-all bg-[#FA8072] hover:bg-[#E57373] text-white"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <svg className="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Ajouter une option
              </motion.button>
            </div>

            {/* Customization Form */}
            <div className="space-y-6">
              <div className="p-5 rounded-xl bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-lg border border-white/10">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-white/70 mb-2 flex items-center">
                      <svg className="w-4 h-4 mr-2 text-[#FA8072]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                      Nom de l'option
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Taille, Sauce, Garniture"
                      value={customOption.name}
                      onChange={(e) => setCustomOption({ ...customOption, name: e.target.value })}
                      className="w-full p-3 rounded-xl bg-white/10 text-white border border-white/20 placeholder-white/50 focus:ring-2 focus:ring-[#FA8072]/50 focus:outline-none transition-all hover:border-white/40"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="block text-sm text-white/70 flex items-center">
                        <svg className="w-4 h-4 mr-2 text-[#FA8072]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                        </svg>
                        Choix disponibles
                      </label>
                      <motion.button
                        type="button"
                        onClick={addOptionField}
                        className="text-xs flex items-center px-2 py-1 rounded-lg transition-all bg-white/10 hover:bg-white/20 text-white"
                        whileHover={{ scale: 1.05 }}
                      >
                        <svg className="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                        Ajouter un choix
                      </motion.button>
                    </div>

                    {customOption.options.map((option, index) => (
                      <div key={index} className="grid grid-cols-2 gap-3 mb-3">
                        <div>
                          <input
                            type="text"
                            placeholder="Nom du choix"
                            value={option.name}
                            onChange={(e) => handleOptionChange(index, 'name', e.target.value)}
                            className="w-full p-2 rounded-lg bg-white/10 text-white border border-white/20 placeholder-white/50 focus:ring-2 focus:ring-[#FA8072]/50 focus:outline-none transition-all hover:border-white/40"
                          />
                        </div>
                        <div className="relative">
                          <input
                            type="number"
                            placeholder="Prix"
                            value={option.price}
                            onChange={(e) => handleOptionChange(index, 'price', parseFloat(e.target.value))}
                            className="w-full p-2 pl-8 rounded-lg bg-white/10 text-white border border-white/20 placeholder-white/50 focus:ring-2 focus:ring-[#FA8072]/50 focus:outline-none transition-all hover:border-white/40"
                            step="0.01"
                          />
                          <div className="absolute left-2.5 top-2.5 text-[#FA8072]/60">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Added Customizations */}
              {formData.customizationOptions.length > 0 && (
                <div className="space-y-4">
                  <h4 className="text-sm font-medium text-white/80 flex items-center">
                    <svg className="w-4 h-4 mr-2 text-[#FA8072]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                    </svg>
                    Options ajoutées
                  </h4>
                  {formData.customizationOptions.map((option, index) => (
                    <motion.div
                      key={index}
                      className="p-4 rounded-xl bg-white/5 border border-white/10"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <div className="flex justify-between items-center mb-2">
                        <h5 className="font-medium text-white">{option.name}</h5>
                        <button
                          type="button"
                          onClick={() => {
                            setFormData(prev => ({
                              ...prev,
                              customizationOptions: prev.customizationOptions.filter((_, i) => i !== index)
                            }));
                          }}
                          className="text-[#FA8072] hover:text-white"
                        >
                          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                      <div className="space-y-2">
                        {option.options.map((opt, idx) => (
                          <div key={idx} className="flex justify-between text-sm text-white/80">
                            <span>{opt.name}</span>
                            <span>+{opt.price.toFixed(2)}€</span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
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
                const sections = ['basic', 'allergens', 'customization'];
                const currentIndex = sections.indexOf(activeSection);
                setActiveSection(sections[currentIndex - 1]);
              }}
              className="flex items-center px-6 py-3 rounded-lg font-medium transition-all bg-white/10 hover:bg-white/20 text-white"
              whileHover={{ x: -5 }}
            >
              <svg className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
              </svg>
              Précédent
            </motion.button>
          )}
          
          {activeSection !== 'customization' ? (
            <motion.button
              type="button"
              onClick={() => {
                const sections = ['basic', 'allergens', 'customization'];
                const currentIndex = sections.indexOf(activeSection);
                setActiveSection(sections[currentIndex + 1]);
              }}
              className="flex items-center px-6 py-3 rounded-lg font-medium transition-all bg-[#FA8072] hover:bg-[#E57373] text-white ml-auto"
              whileHover={{ x: 5 }}
            >
              Suivant
              <svg className="h-5 w-5 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
              </svg>
            </motion.button>
          ) : (
            <motion.div className="flex items-center gap-4 ml-auto">
              <motion.button
                type="button"
                onClick={() => setActiveSection('allergens')}
                className="flex items-center px-6 py-3 rounded-lg font-medium transition-all bg-white/10 hover:bg-white/20 text-white"
                whileHover={{ x: -5 }}
              >
                <svg className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                </svg>
                Précédent
              </motion.button>
              
              <motion.button
                type="submit"
                className="flex items-center px-8 py-3 rounded-lg font-medium transition-all bg-gradient-to-r from-[#FA8072] to-[#FFA07A] hover:from-[#E57373] hover:to-[#FA8072] text-white shadow-lg shadow-[#FA8072]/30"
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
                    Enregistrement...
                  </span>
                ) : (
                  <>
                    <svg className="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                    </svg>
                    Enregistrer le plat
                  </>
                )}
              </motion.button>
            </motion.div>
          )}
        </motion.div>
      </form>
    </div>
    </PageLayout>
  );
};

export default AjouterDish;