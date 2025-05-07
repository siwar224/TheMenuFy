import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import PageLayout from '../components/PageLayout';

const CartPage = () => {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false); // Plus besoin de charger depuis l'API

  // Palette de couleurs
  const colors = {
    primary: '#FF6B6B',
    secondary: '#4ECDC4',
    accent: '#FFE66D',
    dark: 'transparent',
    light: '#F7FFF7',
    warning: '#FF9F1C',
    success: '#2EC4B6'
  };

  // Récupérer le panier depuis le localStorage
  useEffect(() => {
    const savedCart = localStorage.getItem('localCart');
    if (savedCart) {
      setCartItems(JSON.parse(savedCart));
    }
  }, []);

  // Sauvegarder le panier dans le localStorage à chaque modification
  useEffect(() => {
    localStorage.setItem('localCart', JSON.stringify(cartItems));
  }, [cartItems]);

  // Mettre à jour la quantité
  const updateQuantity = (itemId, newQuantity) => {
    setCartItems(cartItems.map(item => 
      item._id === itemId ? { ...item, quantity: newQuantity } : item
    ));
    toast.success('Quantité mise à jour');
  };

  // Supprimer un article
  const removeItem = (itemId) => {
    setCartItems(cartItems.filter(item => item._id !== itemId));
    toast.success('Article retiré du panier');
  };

  // Vider le panier
  const clearCart = () => {
    setCartItems([]);
    toast.success('Panier vidé');
  };

  // Calculer le total
  const calculateTotal = () => {
    return cartItems.reduce((total, item) => {
      const basePrice = item.dish.basePrice * item.quantity;
      const optionsPrice = item.selectedCustomizations?.reduce(
        (sum, opt) => sum + (opt.selectedOption?.price || 0) * item.quantity, 
        0
      ) || 0;
      return total + basePrice + optionsPrice;
    }, 0).toFixed(2);
  };

  return (
    <PageLayout>
      <div className="container mx-auto px-4 py-8 max-w-6xl min-h-screen" style={{ backgroundColor: colors.dark }}>
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-white">Votre Panier</h1>
          <p className="text-white mt-2">Revoyez et modifiez vos articles</p>
        </div>

        {cartItems.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-white text-xl mb-4">Votre panier est vide</div>
            <button
              onClick={() => navigate('/eventcustomization')}
              className="px-6 py-3 rounded-lg font-medium shadow-md transition-all duration-300 hover:shadow-lg"
              style={{ backgroundColor: colors.primary, color: 'white' }}
            >
              Explorer nos événements
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-8">
            {/* Colonne des articles */}
            <div className="md:col-span-2">
              <div className="rounded-2xl shadow-lg bg-white/5 p-6 mb-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold text-white">Vos plats sélectionnés</h2>
                  <button
                    onClick={clearCart}
                    className="text-sm text-red-400 hover:text-red-300"
                  >
                    Vider le panier
                  </button>
                </div>
                
                <div className="space-y-6">
                  {cartItems.map(item => (
                    <div 
                      key={item._id} 
                      className="rounded-xl p-6 flex flex-col md:flex-row"
                      style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)' }}
                    >
                      {/* Image du plat */}
                      <div className="w-full md:w-1/3 mb-4 md:mb-0">
                        <div className="aspect-video overflow-hidden rounded-lg">
                          <img 
                            src={item.dish.image || '/images/dishes/default.jpg'} 
                            alt={item.dish.name} 
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </div>
                      
                      {/* Détails du plat */}
                      <div className="w-full md:w-2/3 md:pl-6">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="text-lg font-semibold text-white">{item.dish.name}</h3>
                            <p className="text-white opacity-80 text-sm mt-1">{item.dish.description}</p>
                            <p className="text-white font-medium mt-2">
                              {item.dish.basePrice.toFixed(2)}€ × {item.quantity} = {(item.dish.basePrice * item.quantity).toFixed(2)}€
                            </p>
                          </div>
                          <button 
                            onClick={() => removeItem(item._id)}
                            className="text-white opacity-70 hover:opacity-100"
                            aria-label="Supprimer"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                          </button>
                        </div>
                        
                        {/* Personnalisations */}
                        {item.selectedCustomizations?.length > 0 && (
                          <div className="mt-3">
                            <p className="text-xs text-white opacity-70 mb-1">PERSONNALISATIONS :</p>
                            <ul className="space-y-1">
                              {item.selectedCustomizations.map((custom, index) => (
                                <li key={index} className="text-xs text-white opacity-80">
                                  • {custom.optionName}: {custom.selectedOption.name} 
                                  {custom.selectedOption.price > 0 && ` (+${custom.selectedOption.price.toFixed(2)}€)`}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        
                        {/* Instructions spéciales */}
                        {item.specialInstructions && (
                          <div className="mt-3">
                            <p className="text-xs text-white opacity-70 mb-1">INSTRUCTIONS :</p>
                            <p className="text-xs text-white opacity-80">{item.specialInstructions}</p>
                          </div>
                        )}
                        
                        {/* Contrôle de quantité */}
                        <div className="mt-4 flex items-center">
                          <label className="block text-white font-medium text-sm mr-4">Quantité :</label>
                          <div className="flex items-center">
                            <button 
                              onClick={() => updateQuantity(item._id, Math.max(1, item.quantity - 1))}
                              className="w-8 h-8 rounded-l-lg flex items-center justify-center"
                              style={{ backgroundColor: `${colors.primary}40`, color: 'white' }}
                              disabled={item.quantity <= 1}
                            >
                              -
                            </button>
                            <span 
                              className="w-12 h-8 flex items-center justify-center text-white"
                              style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}
                            >
                              {item.quantity}
                            </span>
                            <button 
                              onClick={() => updateQuantity(item._id, item.quantity + 1)}
                              className="w-8 h-8 rounded-r-lg flex items-center justify-center"
                              style={{ backgroundColor: `${colors.primary}40`, color: 'white' }}
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            {/* Colonne de récapitulatif */}
            <div className="md:col-span-1">
              <div className="rounded-2xl shadow-lg bg-white/5 p-6 sticky top-4">
                <h2 className="text-xl font-bold text-white mb-6">Récapitulatif</h2>
                
                <div className="space-y-4">
                  {cartItems.map(item => {
                    const itemTotal = item.dish.basePrice * item.quantity + 
                      (item.selectedCustomizations?.reduce(
                        (sum, opt) => sum + (opt.selectedOption?.price || 0) * item.quantity, 
                        0
                      ) || 0);
                    
                    return (
                      <div key={item._id} className="flex justify-between text-white text-sm">
                        <span className="truncate max-w-[60%]">
                          {item.dish.name} ×{item.quantity}
                        </span>
                        <span>{itemTotal.toFixed(2)}€</span>
                      </div>
                    );
                  })}
                  
                  <div className="border-t border-white/20 my-4"></div>
                  
                  <div className="flex justify-between text-white font-bold">
                    <span>Total</span>
                    <span className="text-xl" style={{ color: colors.primary }}>
                      {calculateTotal()}€
                    </span>
                  </div>
                  
                  <button
                    onClick={() => navigate('/checkout')}
                    className="w-full mt-6 px-6 py-3 rounded-lg font-medium shadow-lg transition-all duration-300 hover:shadow-xl flex items-center justify-center"
                    style={{ backgroundColor: colors.primary, color: 'white' }}
                  >
                    Passer la commande
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-2" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L12.586 11H5a1 1 0 110-2h7.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </PageLayout>
  );
};

export default CartPage;