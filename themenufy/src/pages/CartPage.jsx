import { useCart } from '../context/CartContext';
import { Link } from 'react-router-dom';
import PageLayout from '../components/PageLayout';

const CartPage = () => {
  const {
    cart,
    removeFromCart,
    updateQuantity,
    cartTotal,
    totalWithShipping, // Utilisez cette valeur
    shippingCost,      // Utilisez cette valeur
    clearCart,
    itemCount,
    purchasedItems 
    
  } = useCart();

  // Palette de couleurs cohérente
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

 
  const handleQuantityChange = (id, newQuantity) => {
    updateQuantity(id, parseInt(newQuantity));
  };

  return (
    <PageLayout>
      <div className="container mx-auto px-4 py-8 max-w-6xl" style={{ backgroundColor: colors.background }}>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-4 md:mb-0">
            Votre Panier {itemCount > 0 && `(${itemCount})`}
          </h1>
          {itemCount > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-white/70">Total:</span>
              <span className="text-2xl font-bold text-white">{totalWithShipping.toFixed(2)} €</span>
            </div>
          )}
        </div>

        {cart.length === 0 ? (
          <div className="text-center py-16 rounded-2xl bg-white/5 border border-white/10">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-white/10 flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-white/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-medium text-white mb-2">Votre panier est vide</h3>
            <p className="text-white/70 mb-6">Explorez nos délicieux kits repas et commencez votre voyage culinaire</p>
            <Link 
              to="/kits-repas" 
              className="inline-flex items-center px-6 py-3 rounded-lg font-medium transition-all hover:scale-105 transform"
              style={{ backgroundColor: colors.primary, color: 'white' }}
            >
              Découvrir les kits repas
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              {cart.map(item => (
                <div key={item.id} className="group relative flex flex-col md:flex-row gap-6 p-6 rounded-2xl backdrop-blur-md bg-white/5 border border-white/10 hover:border-white/20 transition-all duration-300">
                  <div className="md:w-1/3 aspect-[4/3] rounded-xl overflow-hidden">
                    <img 
                      src={item.image} 
                      alt={item.name} 
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>

                  <div className="md:w-2/3 flex flex-col">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-xl font-semibold text-white">{item.name}</h3>
                      <button 
                        onClick={() => removeFromCart(item.id)}
                        className="text-white/50 hover:text-white transition-colors"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-3 mb-4">
                      <span className="px-3 py-1 text-xs rounded-full" style={{ backgroundColor: `${colors.primary}20`, color: colors.primary }}>
                        {item.category}
                      </span>
                      <span className="text-white/70 text-sm">
                        {item.price.toFixed(2)} €/portion
                      </span>
                    </div>

                    <div className="mt-auto flex flex-wrap justify-between items-center">
                      <select
                        value={item.quantity}
                        onChange={(e) => handleQuantityChange(item.id, e.target.value)}
                        className="border border-white/20 rounded-lg px-3 py-2 bg-white/5 text-white focus:outline-none focus:ring-1 focus:ring-white/50"
                      >
                        {[...Array(item.maxServings || 10).keys()].map(num => (
                          <option key={num + 1} value={num + 1} className="bg-gray-800">
                            {num + 1}
                          </option>
                        ))}
                      </select>
                      
                      <span className="text-xl font-bold text-white ml-4">
                        {(item.price * item.quantity).toFixed(2)} €
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="lg:col-span-1">
              <div className="sticky top-6 p-6 rounded-2xl backdrop-blur-md bg-white/5 border border-white/10">
                <h3 className="text-xl font-semibold text-white mb-6">Récapitulatif</h3>
                
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-white/70">Sous-total ({itemCount} articles)</span>
                    <span className="text-white">{cartTotal.toFixed(2)} €</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/70">Livraison</span>
                    <span className="text-white">{shippingCost.toFixed(2)} €</span>
                  </div>
                  <div className="border-t border-white/10 pt-4 flex justify-between">
                    <span className="text-white font-medium">Total</span>
                    <span className="text-xl font-bold text-white">{totalWithShipping.toFixed(2)} €</span>
                  </div>
                </div>

                <Link 
  to="/checkout"
  className="w-full mt-6 py-3 px-6 rounded-lg font-medium transition-all flex items-center justify-center hover:scale-105 transform"
  style={{ backgroundColor: colors.primary, color: 'white' }}
>
  Passer la commande
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-2" viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M10.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L12.586 11H5a1 1 0 110-2h7.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
  </svg>
</Link>

                <button
                  onClick={clearCart}
                  className="w-full mt-4 text-center text-red-400 hover:text-red-300 transition-colors"
                >
                  Vider le panier
                </button>

                <Link 
                  to="/kits-repas" 
                  className="flex items-center justify-center gap-2 mt-6 text-white/70 hover:text-white transition-colors"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
                  </svg>
                  Continuer vos achats
                </Link>
              </div>
            </div>
          </div>
        )}
        {/* Section des achats précédents */}
{purchasedItems.length > 0 && (
  <div className="mt-12">
    <h2 className="text-2xl font-bold text-white mb-6">Vos achats récents</h2>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {purchasedItems.slice(0, 3).map((item, index) => (
        <div key={index} className="bg-white/5 p-4 rounded-lg border border-white/10">
          <div className="flex justify-between text-white mb-2">
            <span>Commande #{index + 1}</span>
            <span className="text-sm text-white/50">
              {new Date(item.purchasedAt).toLocaleDateString()}
            </span>
          </div>
          <Link 
            to={`/kits-repas/${item.mealKitId}`}
            className="text-blue-400 hover:underline text-sm"
          >
            Voir le kit
          </Link>
        </div>
      ))}
    </div>
  </div>
)}
      </div>
    </PageLayout>
  );
};

export default CartPage;