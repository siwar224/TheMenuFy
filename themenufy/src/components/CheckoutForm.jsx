import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const CheckoutForm = () => {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { cart, cartTotal, totalWithShipping, shippingCost } = useCart();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    address: '',
    city: '',
    postalCode: '',
    country: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };
  const generateOrderNumber = () => {
    const date = new Date();
    const timestamp = date.getTime();
    const random = Math.floor(Math.random() * 10000);
    return `CMD-${timestamp}-${random}`;
  };
  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!stripe || !elements) return;

    setLoading(true);
    setError(null);

    try {
        const orderNumber = generateOrderNumber(); // Génération du numéro

        const { error: pmError, paymentMethod } = await stripe.createPaymentMethod({
            type: 'card',
            card: elements.getElement(CardElement),
            billing_details: {
              name: formData.name,
              email: formData.email,
              address: {
                line1: formData.address,
                city: formData.city,
                postal_code: formData.postalCode,
                country: formData.country
              }
        }
      });
      if (pmError) throw pmError;

      const response = await fetch('http://localhost:5000/api/payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentMethodId: paymentMethod.id,
          amount: Math.round(totalWithShipping * 100),
          customerDetails: formData, // 👈 tu peux garder ça si tu veux tout envoyer
          email: formData.email  ,    // 👈 envoie l'email séparément si tu l'utilises dans le backend
          orderNumber: orderNumber        
        })
      });
      

      if (!response.ok) throw new Error('Erreur réseau');

      const result = await response.json();

      if (result.requires_action) {
        const { error: confirmError } = await stripe.confirmPayment({
          elements,
          clientSecret: result.client_secret,
          confirmParams: {
            return_url: `${window.location.origin}/confirmation`,
            payment_method_data: {
              billing_details: {
                name: formData.name,
                email: formData.email,
                address: {
                  line1: formData.address,
                  city: formData.city,
                  postal_code: formData.postalCode,
                  country: formData.country
                }
              }
            }
          },
        });
        if (confirmError) throw confirmError;
      } else if (result.success) {
        navigate('/confirmation', { 
            state: { 
              orderNumber: orderNumber,
              customerDetails: formData,
              amount: totalWithShipping
            } 
          });
        
      } else {
        throw new Error(result.error || 'Paiement échoué');
      }

    } catch (err) {
      setError(err.message);
      console.error('Erreur de paiement:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto">
      <h2 className="text-xl font-semibold text-white mb-6">Finalisez votre paiement</h2>
      
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-white mb-1">Nom complet</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border-b border-gray-400 focus:border-blue-400 focus:outline-none bg-transparent text-white placeholder-gray-300"
              placeholder="Jean Dupont"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-white mb-1">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border-b border-gray-400 focus:border-blue-400 focus:outline-none bg-transparent text-white placeholder-gray-300"
              placeholder="jean.dupont@example.com"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-white mb-1">Adresse</label>
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border-b border-gray-400 focus:border-blue-400 focus:outline-none bg-transparent text-white placeholder-gray-300"
              placeholder="123 Rue de la Paix"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-white mb-1">Ville</label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border-b border-gray-400 focus:border-blue-400 focus:outline-none bg-transparent text-white placeholder-gray-300"
                placeholder="Paris"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-white mb-1">Code postal</label>
              <input
                type="text"
                name="postalCode"
                value={formData.postalCode}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border-b border-gray-400 focus:border-blue-400 focus:outline-none bg-transparent text-white placeholder-gray-300"
                placeholder="75001"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-white mb-1">Pays</label>
            <select
              name="country"
              value={formData.country}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border-b border-gray-400 focus:border-blue-400 focus:outline-none bg-transparent text-white"
            >
              <option value="" className="text-gray-700">Sélectionnez un pays</option>
              <option value="FR" className="text-gray-700">France</option>
              <option value="BE" className="text-gray-700">Belgique</option>
              <option value="CH" className="text-gray-700">Suisse</option>
            </select>
          </div>
        </div>

        <div className="mt-6">
          <h3 className="text-sm font-medium text-white mb-3">Détails de la carte</h3>
          <div className="p-3 border border-gray-400 rounded-md">
            <CardElement 
              options={{
                style: {
                  base: {
                    fontSize: '16px',
                    color: '#ffffff',
                    '::placeholder': {
                      color: '#d1d5db',
                    },
                    backgroundColor: 'transparent',
                  },
                  invalid: {
                    color: '#f87171',
                  },
                },
              }} 
            />
          </div>
        </div>

        <div className="border-t border-gray-400 pt-4 mt-6">
          <div className="flex justify-between text-sm text-white mb-1">
            <span>Sous-total</span>
            <span>€{cartTotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm text-white mb-1">
            <span>Livraison</span>
            <span>€{shippingCost.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-base font-medium text-white mt-3 pt-3 border-t border-gray-400">
            <span>Total</span>
            <span className="text-blue-300">€{totalWithShipping.toFixed(2)}</span>
          </div>
        </div>

        <button
          type="submit"
          disabled={!stripe || loading}
          className={`w-full py-3 px-4 rounded-md font-medium mt-6 transition-colors ${
            !stripe || loading 
              ? 'bg-gray-500 cursor-not-allowed text-gray-200' 
              : 'bg-blue-600 hover:bg-blue-700 text-white'
          }`}
        >
          {loading ? (
            <span className="flex items-center justify-center">
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Traitement en cours...
            </span>
          ) : (
            `Payer €${totalWithShipping.toFixed(2)}`
          )}
        </button>

        {error && (
          <div className="p-3 text-sm text-red-300 bg-red-900 bg-opacity-30 rounded-md mt-4">
            <p>{error}</p>
          </div>
        )}
      </form>
    </div>
  );
};

export default CheckoutForm;