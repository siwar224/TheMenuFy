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
    <PageLayout title="Recommandations globales">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {kits.map((kit, index) => (
          <div key={index} className="border p-4 rounded-lg shadow bg-white">
            <h3 className="font-semibold text-lg mb-2">{kit.name}</h3>
            <p className="text-gray-700">{kit.description}</p>
          </div>
        ))}
      </div>
    </PageLayout>
  );
}
export default GlobalRecommendationsPage;