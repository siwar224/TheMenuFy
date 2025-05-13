// contexts/CartContext.jsx
import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const shippingCost = 4.99; // Définir les frais de livraison ici
  const [purchasedItems, setPurchasedItems] = useState([]);
  // Charger le panier depuis localStorage
  useEffect(() => {
    const savedCart = localStorage.getItem('mealKitCart');
    const savedPurchases = localStorage.getItem('purchasedMealKits'); // Nouveau
    setCart(savedCart ? JSON.parse(savedCart) : []);
    setPurchasedItems(savedPurchases ? JSON.parse(savedPurchases) : []); // Nouveau
  }, []);

  // Sauvegarder le panier
  useEffect(() => {
    localStorage.setItem('mealKitCart', JSON.stringify(cart));
    localStorage.setItem('purchasedMealKits', JSON.stringify(purchasedItems)); // Nouveau
  }, [cart, purchasedItems]); 
  const addPurchase = (items) => {
    setPurchasedItems(prev => [
      ...prev,
      ...items.map(item => ({
        mealKitId: item.id,
        purchasedAt: new Date().toISOString(),
        quantity: item.quantity
      }))
    ]);
  };
  
  const isPurchased = (mealKitId) => {
    return purchasedItems.some(item => item.mealKitId === mealKitId);
  };
  const addToCart = (mealKit, servings) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === mealKit._id);
      
      return existing
        ? prev.map(item => 
            item.id === mealKit._id
              ? { ...item, quantity: item.quantity + servings }
              : item
          )
        : [
            ...prev,
            {
              id: mealKit._id,
              name: mealKit.name,
              price: mealKit.price,
              image: mealKit.images?.[0] || '',
              quantity: servings,
              maxServings: 10,
              mealKitData: mealKit // Nouveau - stocke les données complètes
            }
          ];
    });
  };

  const removeFromCart = (id) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const updateQuantity = (id, newQuantity) => {
    setCart(prev =>
      prev.map(item =>
        item.id === id
          ? { ...item, quantity: Math.min(newQuantity, item.maxServings) }
          : item
      )
    );
  };

  const clearCart = () => setCart([]);

  const cartTotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
  const totalWithShipping = cartTotal + shippingCost;
  const itemCount = cart.reduce((count, item) => count + item.quantity, 0);

  return (
    <CartContext.Provider
    value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartTotal,
        totalWithShipping, // Ajoutez ceci
        shippingCost,      // Ajoutez ceci
        itemCount,
        purchasedItems, // Nouveau
      addPurchase,    // Nouveau
      isPurchased     // Nouveau
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);