import { useEffect, useState } from "react";
import axios from "axios";
import PageLayout from "../components/PageLayout";

const RecommendedKitsPage = () => {
  const [kits, setKits] = useState([]);

  useEffect(() => {
    const fetchRecommended = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/mealKits/recommended");
        setKits(res.data);
      } catch (error) {
        console.error("Erreur lors du chargement des kits recommandés", error);
      }
    };
    fetchRecommended();
  }, []);

  return (
    <PageLayout title="✨ Kits Repas Recommandés">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {kits.map((kit) => (
          <div key={kit._id} className="bg-white/10 text-white rounded-xl p-4 shadow-md">
            <h3 className="text-xl font-bold">{kit.name}</h3>
            <p className="text-sm text-gray-300">{kit.description}</p>
            <p className="mt-2 text-yellow-400 font-semibold">
              Score global : {(kit.overallSentimentScore * 100).toFixed(1)}%
            </p>
          </div>
        ))}
      </div>
    </PageLayout>
  );
};

export default RecommendedKitsPage;
