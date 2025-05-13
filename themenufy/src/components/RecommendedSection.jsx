import { useEffect, useState } from "react";
import axios from "axios";

const RecommendedSection = () => {
  const [kits, setKits] = useState([]);

  useEffect(() => {
    const fetchRecommended = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get("http://localhost:5000/api/mealKits/recommended", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setKits(res.data);
      } catch (err) {
        console.error("Erreur chargement recommandations :", err);
      }
    };

    fetchRecommended();
  }, []);

  return (
    <div className="mt-10">
      <h2 className="text-2xl font-bold text-white mb-4">Recommandé pour vous</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {kits.map((kit) => (
          <div key={kit._id} className="bg-white/10 p-4 rounded-xl text-white">
            <h3 className="font-semibold text-lg">{kit.name}</h3>
            <p className="text-sm text-gray-300">{kit.description}</p>
            <p className="text-yellow-400 mt-1">Score : {kit.overallSentimentScore.toFixed(2)}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecommendedSection;
