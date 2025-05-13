import { useEffect, useState } from "react";
import axios from "axios";
import PageLayout from "../components/PageLayout";

const PersonalRecommendationsPage = () => {
  const [kits, setKits] = useState([]);

  useEffect(() => {
    const fetchKits = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get("http://localhost:5000/api/mealKits/personal-recommendations", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setKits(res.data);
      } catch (error) {
        console.error("Erreur lors du chargement des recommandations personnelles", error);
      }
    };

    fetchKits();
  }, []);

  return (
    <PageLayout title="🍽️ Vos Recommandations Personnelles">
      {kits.length === 0 ? (
        <p className="text-gray-300">Aucune recommandation trouvée. Essayez de laisser des avis positifs !</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {kits.map((kit) => (
            <div key={kit._id} className="bg-white/10 text-white rounded-xl p-4 shadow-md">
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
              <p className="text-sm text-gray-300">{kit.description}</p>
            </div>
          ))}
        </div>
      )}
    </PageLayout>
  );
};

export default PersonalRecommendationsPage;
