// src/pages/GlobalRecommendationsPage.jsx
import { useEffect, useState } from 'react';
import axios from 'axios';
import PageLayout from '../components/PageLayout';

function GlobalRecommendationsPage() {
  const [kits, setKits] = useState([]);

  useEffect(() => {
    axios.get('http://localhost:5000/api/recommendations/global')
      .then(res => {
        setKits(res.data);
      })
      .catch(err => {
        console.error('Erreur lors du chargement des recommandations globales :', err);
      });
  }, []);

   return (
    <PageLayout title="Recommandation Globale">
      {kits.length === 0 ? (
        <p className="text-gray-300">Aucun kit trouvé selon vos préférences.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {kits.map((kit) => (
            <div key={kit._id} className="bg-white/10 p-4 rounded-lg shadow text-white">
              {kit.images && kit.images.length > 0 && (
  <div className="h-48 w-full overflow-hidden">
    
    <img
    
      src={kit.images[0]} // ✅ Utilisation di
      // recte de l’URL Cloudinary
      alt={kit.name}
      className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
    />
    
   
  </div>
)}
              <h3 className="text-xl font-bold">{kit.name}</h3>
              <p>{kit.description}</p>
            </div>
          ))}
        </div>
      )}
    </PageLayout>
  );
}
export default GlobalRecommendationsPage;