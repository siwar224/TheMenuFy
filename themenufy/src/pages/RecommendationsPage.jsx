import React, { useEffect, useState } from 'react';
import axios from 'axios';
import PageLayout from '../components/PageLayout';

function Recommendations() {
  const [kits, setKits] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        const token = localStorage.getItem('token'); // ou autre méthode pour récupérer le JWT
        const res = await axios.get('http://localhost:5000/api/recommendations/personalized', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        console.log('Données reçues :', res.data);

        setKits(res.data);
      } catch (err) {
        console.error('Erreur recommandations :', err);
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendations();
  }, []);

  if (loading) return <p>Chargement des recommandations...</p>;

   return (
    <PageLayout title="Vos Recommandation">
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

export default Recommendations;
