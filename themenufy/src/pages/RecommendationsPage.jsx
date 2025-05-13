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
    <PageLayout>
    <div className="p-4">
      <h2 className="text-xl font-semibold mb-4 text-white">Vos recommandations</h2>
      {kits.length === 0 ? (
        <p className='text-white'>Aucune recommandation disponible pour l’instant.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {kits.map(kit => (
            <div key={kit._id} className="border p-4 rounded shadow">
              <h3 className="text-lg font-bold">{kit.title}</h3>
              <p>{kit.description}</p>
              {/* Ajoute plus d'infos si besoin */}
            </div>
          ))}
        </div>
      )}
    </div>
    </PageLayout>
  );
}

export default Recommendations;
