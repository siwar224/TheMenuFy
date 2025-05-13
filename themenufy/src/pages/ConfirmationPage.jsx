import { Link, useLocation } from 'react-router-dom';
import PageLayout from '../components/PageLayout';

const ConfirmationPage = () => {
  const { state } = useLocation();
  
  return (
    <PageLayout>
      <div className="container mx-auto px-4 py-12 text-center">
        <div className="max-w-2xl mx-auto bg-white/5 p-8 rounded-2xl border border-white/10">
          <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6 text-green-400 text-2xl">
            ✓
          </div>
          <h1 className="text-3xl font-bold mb-4 text-white">Commande confirmée !</h1>
          
          {state?.orderNumber ? (
            <>
              <p className="mb-6 text-white/80">
                Votre commande <span className="font-mono text-primary">#{state.orderNumber}</span> est en préparation.
              </p>
              <div className="mb-6 text-left max-w-md mx-auto bg-white/5 p-4 rounded-lg">
                <h3 className="font-medium mb-2">Récapitulatif :</h3>
                <p>Montant : <span className="font-medium">€{state.amount?.toFixed(2) || '--'}</span></p>
                {state.customerDetails?.email && (
                  <p className="mt-1">Un email de confirmation a été envoyé à {state.customerDetails.email}</p>
                )}
              </div>
            </>
          ) : (
            <p className="mb-6 text-white/80">Votre commande a été confirmée.</p>
          )}
          
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link 
              to="/" 
              className="inline-block bg-white/10 px-6 py-3 rounded-lg text-white hover:bg-white/20 transition-colors"
            >
              Retour à l'accueil
            </Link>
            <Link 
              to="/mon-compte/mes-commandes" 
              className="inline-block bg-primary px-6 py-3 rounded-lg text-white hover:opacity-90 transition-opacity"
            >
              Voir mes commandes
            </Link>
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

export default ConfirmationPage;