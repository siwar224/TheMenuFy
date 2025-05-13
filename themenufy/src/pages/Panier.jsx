import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { 
  SparklesIcon, 
  ArrowLeftIcon, 
  ShoppingBagIcon,
  XMarkIcon,
  PlusIcon,
  MinusIcon,
  PencilSquareIcon,
  TrashIcon
} from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import PageLayout from "../components/PageLayout";

const Panier = () => {
  const [panier, setPanier] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isEditingEvent, setIsEditingEvent] = useState(false);
  const [editedEvent, setEditedEvent] = useState({
    eventType: '',
    date: '',
    guestCount: 10,
    theme: '',
    specialRequirements: ''
  });
  const [editingItem, setEditingItem] = useState(null);
  const navigate = useNavigate();

  // Chargement du panier
  const fetchPanier = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        navigate('/login');
        return;
      }
      
      const response = await axios.get('http://localhost:5000/api/orders/cart', {
        headers: { Authorization: `Bearer ${token}` }
      });
       
      setPanier(response.data);
      if (response.data?.eventDetails) {
        setEditedEvent({
          eventType: response.data.eventDetails.eventType || '',
          date: response.data.eventDetails.date?.split('T')[0] || '',
          guestCount: response.data.eventDetails.guestCount || 10,
          theme: response.data.eventDetails.theme || '',
          specialRequirements: response.data.eventDetails.specialRequirements || ''
        });
      }
      setLoading(false);
    } catch (error) {
      console.error('Erreur de chargement:', error);
      toast.error('Échec du chargement du panier');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPanier();
  }, [navigate]);

  // Mise à jour complète du panier
  const updateCart = async (updatedData) => {
    try {
      setIsProcessing(true);
      const token = localStorage.getItem("token");
      const response = await axios.put('http://localhost:5000/api/orders/cart', updatedData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPanier(response.data);
      toast.success('Panier mis à jour avec succès');
      return true;
    } catch (error) {
      console.error('Erreur de mise à jour:', error);
      toast.error(error.response?.data?.message || 'Échec de la mise à jour');
      return false;
    } finally {
      setIsProcessing(false);
    }
  };

  // Modification de l'événement
  const handleEventUpdate = async () => {
    const success = await updateCart({
      eventDetails: editedEvent,
      items: panier.items,
      totalPrice: panier.totalPrice
    });
    
    if (success) {
      setIsEditingEvent(false);
    }
  };

  // Modification d'un article
  const handleItemUpdate = async (itemId, updatedItem) => {
    const updatedItems = panier.items.map(item => 
      item._id === itemId ? { ...item, ...updatedItem } : item
    );
    
    const success = await updateCart({
      eventDetails: panier.eventDetails,
      items: updatedItems,
      totalPrice: updatedItems.reduce((total, item) => total + (item.unitPrice * item.quantity), 0)
    });
    
    if (success) {
      setEditingItem(null);
    }
  };

  // Suppression d'un article
  const handleItemDelete = async (itemId) => {
    if (window.confirm('Supprimer cet article du panier ?')) {
      const updatedItems = panier.items.filter(item => item._id !== itemId);
      const newTotal = updatedItems.reduce((total, item) => total + (item.unitPrice * item.quantity), 0);
      
      if (updatedItems.length === 0) {
        // Si panier vide, suppression complète
        try {
          setIsProcessing(true);
          const token = localStorage.getItem("token");
          await axios.delete('http://localhost:5000/api/orders/cart', {
            headers: { Authorization: `Bearer ${token}` }
          });
          setPanier(null);
          toast.success('Panier vidé avec succès');
        } catch (error) {
          console.error('Erreur de suppression:', error);
          toast.error('Échec de la suppression du panier');
        } finally {
          setIsProcessing(false);
        }
      } else {
        await updateCart({
          eventDetails: panier.eventDetails,
          items: updatedItems,
          totalPrice: newTotal
        });
      }
    }
  };

  // Passage de commande
  const handleCheckout = async () => {
    try {
      setIsProcessing(true);
      const token = localStorage.getItem("token");
      await axios.post('http://localhost:5000/api/orders/checkout', {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPanier(null);
      toast.success('Commande passée avec succès !');
      navigate('/commandes');
    } catch (error) {
      console.error('Erreur lors de la commande:', error);
      toast.error(error.response?.data?.message || 'Échec de la commande');
    } finally {
      setIsProcessing(false);
    }
  };

  if (loading) {
    return (
      <PageLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#FF6B6B] mb-4"></div>
            <p className="text-white text-lg">Chargement du panier...</p>
          </div>
        </div>
      </PageLayout>
    );
  }

  if (!panier) {
    return (
      <PageLayout>
        <div className="min-h-screen flex items-center justify-center px-4">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-md w-full bg-white/5 backdrop-blur-lg rounded-2xl p-8 border border-white/10 text-center"
          >
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-[#FF6B6B]/10 mb-4">
              <ShoppingBagIcon className="h-6 w-6 text-[#FF6B6B]" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Votre panier est vide</h2>
            <p className="text-gray-300 mb-6">Explorez notre menu pour découvrir nos délicieuses options</p>
            <button 
              onClick={() => navigate('/menu')} 
              className="w-full bg-[#FF6B6B] hover:bg-[#e55e5e] text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
            >
              <SparklesIcon className="h-5 w-5" />
              Parcourir le menu
            </button>
          </motion.div>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <motion.div className="flex items-center mb-8">
            <button 
              onClick={() => navigate(-1)} 
              className="flex items-center text-[#FF6B6B] hover:text-[#e55e5e] transition-colors"
            >
              <ArrowLeftIcon className="h-5 w-5 mr-2" />
              Retour
            </button>
            <h1 className="text-3xl font-bold text-white ml-6">Votre Panier</h1>
          </motion.div>

          {/* Section Événement */}
          <motion.div 
            className="bg-white/5 backdrop-blur-sm rounded-xl p-6 mb-8 border border-white/10"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-white flex items-center">
                <SparklesIcon className="h-5 w-5 text-[#FF6B6B] mr-2" />
                Détails de l'événement
              </h2>
              {!isEditingEvent && (
                <button 
                  onClick={() => setIsEditingEvent(true)}
                  className="flex items-center text-[#FF6B6B] hover:text-[#e55e5e] text-sm"
                >
                  <PencilSquareIcon className="h-4 w-4 mr-1" />
                  Modifier
                </button>
              )}
            </div>

            {isEditingEvent ? (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-4"
              >
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-white text-sm mb-1">Type d'événement</label>
                    <input
                      type="text"
                      name="eventType"
                      value={editedEvent.eventType}
                      onChange={(e) => setEditedEvent({...editedEvent, eventType: e.target.value})}
                      className="w-full p-2 rounded bg-white/10 border border-white/20 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-white text-sm mb-1">Date</label>
                    <input
                      type="date"
                      name="date"
                      value={editedEvent.date}
                      onChange={(e) => setEditedEvent({...editedEvent, date: e.target.value})}
                      className="w-full p-2 rounded bg-white/10 border border-white/20 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-white text-sm mb-1">Nombre d'invités</label>
                    <input
                      type="number"
                      name="guestCount"
                      value={editedEvent.guestCount}
                      onChange={(e) => setEditedEvent({...editedEvent, guestCount: parseInt(e.target.value) || 0})}
                      min="1"
                      className="w-full p-2 rounded bg-white/10 border border-white/20 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-white text-sm mb-1">Thème</label>
                    <input
                      type="text"
                      name="theme"
                      value={editedEvent.theme}
                      onChange={(e) => setEditedEvent({...editedEvent, theme: e.target.value})}
                      className="w-full p-2 rounded bg-white/10 border border-white/20 text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-white text-sm mb-1">Exigences spéciales</label>
                  <textarea
                    name="specialRequirements"
                    value={editedEvent.specialRequirements}
                    onChange={(e) => setEditedEvent({...editedEvent, specialRequirements: e.target.value})}
                    className="w-full p-2 rounded bg-white/10 border border-white/20 text-white"
                    rows="3"
                  />
                </div>
                <div className="flex justify-end space-x-3 pt-2">
                  <button
                    onClick={() => setIsEditingEvent(false)}
                    className="px-4 py-2 rounded border border-[#FF6B6B] text-[#FF6B6B] hover:bg-[#FF6B6B]/10"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={handleEventUpdate}
                    disabled={isProcessing}
                    className="px-4 py-2 rounded bg-[#FF6B6B] hover:bg-[#e55e5e] text-white disabled:opacity-50"
                  >
                    {isProcessing ? 'Enregistrement...' : 'Enregistrer'}
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="grid md:grid-cols-2 gap-4 text-gray-300"
              >
                <div>
                  <p className="font-medium">Type:</p>
                  <p>{panier.eventDetails.eventType}</p>
                </div>
                <div>
                  <p className="font-medium">Date:</p>
                  <p>{new Date(panier.eventDetails.date).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="font-medium">Nombre d'invités:</p>
                  <p>{panier.eventDetails.guestCount}</p>
                </div>
                {panier.eventDetails.theme && (
                  <div>
                    <p className="font-medium">Thème:</p>
                    <p>{panier.eventDetails.theme}</p>
                  </div>
                )}
                {panier.eventDetails.specialRequirements && (
                  <div className="md:col-span-2">
                    <p className="font-medium">Exigences spéciales:</p>
                    <p>{panier.eventDetails.specialRequirements}</p>
                  </div>
                )}
              </motion.div>
            )}
          </motion.div>

          {/* Liste des articles */}
          <motion.div 
            className="bg-white/5 backdrop-blur-sm rounded-xl overflow-hidden mb-8 border border-white/10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="divide-y divide-white/10">
              {panier.items.map((item, index) => (
                <motion.div 
                  key={item._id || index}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="p-6"
                >
                  {editingItem === item._id ? (
                    <div className="space-y-4">
                      <div className="flex justify-between items-start">
                        <h3 className="text-lg font-medium text-white">{item.name}</h3>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => setEditingItem(null)}
                            className="text-gray-400 hover:text-white"
                          >
                            <XMarkIcon className="h-5 w-5" />
                          </button>
                        </div>
                      </div>
                      
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-white text-sm mb-1">Quantité</label>
                          <div className="flex items-center border border-white/20 rounded-lg overflow-hidden">
                            <button 
                              onClick={() => handleItemUpdate(item._id, { quantity: Math.max(1, item.quantity - 1) })}
                              className="px-3 py-1 bg-white/10 hover:bg-white/20 transition-colors"
                              disabled={item.quantity <= 1}
                            >
                              <MinusIcon className="h-4 w-4 text-white" />
                            </button>
                            <span className="px-3 py-1 text-white">{item.quantity}</span>
                            <button 
                              onClick={() => handleItemUpdate(item._id, { quantity: item.quantity + 1 })}
                              className="px-3 py-1 bg-white/10 hover:bg-white/20 transition-colors"
                            >
                              <PlusIcon className="h-4 w-4 text-white" />
                            </button>
                          </div>
                        </div>
                        
                        {item.customizations && Object.entries(item.customizations).map(([key, value]) => (
                          <div key={key}>
                            <label className="block text-white text-sm mb-1">{key}</label>
                            <input
                              type="text"
                              value={value}
                              onChange={(e) => handleItemUpdate(item._id, { 
                                customizations: {
                                  ...item.customizations,
                                  [key]: e.target.value 
                                }
                              })}
                              className="w-full p-2 rounded bg-white/10 border border-white/20 text-white"
                            />
                          </div>
                        ))}
                      </div>
                      
                      <div>
                        <label className="block text-white text-sm mb-1">Instructions spéciales</label>
                        <textarea
                          value={item.specialInstructions}
                          onChange={(e) => handleItemUpdate(item._id, { specialInstructions: e.target.value })}
                          className="w-full p-2 rounded bg-white/10 border border-white/20 text-white"
                          rows="2"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
                      <div className="flex-1 mb-4 sm:mb-0">
                        <div className="flex items-start">
                          <div className="min-w-[80px] h-20 bg-gray-700 rounded-lg overflow-hidden mr-4">
                            {item.image && (
                              <img 
                                src={item.image} 
                                alt={item.name} 
                                className="w-full h-full object-cover"
                              />
                            )}
                          </div>
                          <div>
                            <h3 className="text-lg font-medium text-white">{item.name}</h3>
                            {item.specialInstructions && (
                              <p className="text-sm text-gray-400 mt-1">Note: {item.specialInstructions}</p>
                            )}
                            {item.customizations && Object.keys(item.customizations).length > 0 && (
                              <div className="mt-1">
                                <p className="text-xs text-gray-500">Personnalisations:</p>
                                <ul className="text-xs text-gray-400">
                                  {Object.entries(item.customizations).map(([key, value]) => (
                                    <li key={key}>• {key}: {value}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="text-right min-w-[100px]">
                          <p className="text-white font-medium">{(item.unitPrice * item.quantity).toFixed(2)} €</p>
                          <p className="text-sm text-gray-400">{item.quantity} × {item.unitPrice} €</p>
                        </div>
                        <div className="flex space-x-2">
                          <button 
                            onClick={() => setEditingItem(item._id)}
                            className="text-gray-400 hover:text-[#FF6B6B] p-1"
                          >
                            <PencilSquareIcon className="h-5 w-5" />
                          </button>
                          <button 
                            onClick={() => handleItemDelete(item._id)}
                            className="text-gray-400 hover:text-[#FF6B6B] p-1"
                          >
                            <TrashIcon className="h-5 w-5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Total et bouton de commande */}
          <motion.div 
            className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-white">Total</h3>
              <p className="text-2xl font-bold text-[#FF6B6B]">{panier.totalPrice.toFixed(2)} €</p>
            </div>
            <button
              onClick={handleCheckout}
              disabled={isProcessing || !panier.items.length}
              className={`w-full py-3 px-6 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 ${
                isProcessing || !panier.items.length 
                  ? 'bg-gray-500 cursor-not-allowed' 
                  : 'bg-[#FF6B6B] hover:bg-[#e55e5e] text-white'
              }`}
            >
              {isProcessing ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Traitement...
                </>
              ) : (
                <>
                  <ShoppingBagIcon className="h-5 w-5" />
                  Passer la commande
                </>
              )}
            </button>
          </motion.div>
        </div>
      </div>
    </PageLayout>
  );
};

export default Panier;