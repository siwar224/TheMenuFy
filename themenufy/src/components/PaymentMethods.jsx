import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import CheckoutForm from './CheckoutForm';

const stripePromise = loadStripe('pk_test_51RN2UyQOBOPp3En8svtCwPQZmj00Uji50iSLEMaflctMuEidP3ibLJgiGCoP8MuNO5frkAVvJvGJC4ch47kw6rgg001KsBQqOP');

const PaymentMethods = () => {
  const appearance = {
    theme: 'stripe',
  };

  return (
    <div className="max-w-md mx-auto mt-10">
      <Elements stripe={stripePromise} options={{ appearance }}>
        <CheckoutForm />
      </Elements>
    </div>
  );
};

export default PaymentMethods;