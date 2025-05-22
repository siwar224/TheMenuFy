import { useCart } from '../context/CartContext';
import CheckoutForm from '../components/CheckoutForm';
import PageLayout from '../components/PageLayout';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import axios from 'axios';

const stripePromise = loadStripe("pk_test_51RN2UyQOBOPp3En8svtCwPQZmj00Uji50iSLEMaflctMuEidP3ibLJgiGCoP8MuNO5frkAVvJvGJC4ch47kw6rgg001KsBQqOP");

const CheckoutPage = () => {
  const { 
    cart, 
    cartTotal, 
    totalWithShipping,
    shippingCost,
    addPurchase,
    clearCart
  } = useCart();

  const handlePaymentSuccess = async (paymentIntent) => {
    try {
      // 1. Marquer comme acheté
      addPurchase(cart);
      
      // 2. Enregistrer en base (optionnel)
      const token = localStorage.getItem("token");
      await axios.post('http://localhost:5000/api/orders', {
        items: cart,
        total: totalWithShipping,
        paymentId: paymentIntent.id,
        status: 'completed'
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // 3. Vider le panier
      clearCart();
      
      // 4. Redirection
      window.location.href = `/commande-confirmee?payment_id=${paymentIntent.id}`;
    } catch (error) {
      console.error("Erreur confirmation commande:", error);
      // Toast d'erreur ou autre gestion
    }
  };

  return (
    <PageLayout>
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <h1 className="text-3xl font-bold text-white mb-8">Finalisez votre commande</h1>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Elements stripe={stripePromise}>
            <CheckoutForm 
              totalAmount={totalWithShipping}
              onSuccess={handlePaymentSuccess}
            />
          </Elements>
          
          <div className="bg-white/5 p-6 rounded-2xl border border-white/10">
            <h3 className="text-xl font-semibold mb-6 text-white">Votre commande</h3>
            {cart.map(item => (
              <div key={item.id} className="flex justify-between py-4 border-b border-white/10 text-white">
                <span>{item.name} × {item.quantity}</span>
                <span>{(item.price * item.quantity).toFixed(2)}€</span>
              </div>
            ))}
            <div className="pt-4 border-t border-white/10">
              <div className="flex justify-between mb-2">
                <span className="text-white/70">Sous-total</span>
                <span className="text-white">{cartTotal.toFixed(2)}€</span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="text-white/70">Livraison</span>
                <span className="text-white">{shippingCost.toFixed(2)}€</span>
              </div>
              <div className="flex justify-between font-bold text-lg text-white">
                <span>Total</span>
                <span>{totalWithShipping.toFixed(2)}€</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

export default CheckoutPage;