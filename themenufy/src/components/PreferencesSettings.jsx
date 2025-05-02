import { useEffect, useState } from "react";
import axios from "axios";
import PageLayout from "../components/PageLayout";

const PreferencesSettings = () => {
  const [formData, setFormData] = useState({
    favoriteCuisines: [],
    allergens: [],
    dislikes: [],
    healthProfile: "none",
  });

  const healthOptions = ["none", "athlete", "diabetic", "allergic"];

  useEffect(() => {
    const fetchPreferences = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get("http://localhost:5000/api/users/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setFormData(res.data.preferences || {});
      } catch (err) {
        console.error("Erreur récupération préférences", err);
      }
    };

    fetchPreferences();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "favoriteCuisines" || name === "allergens" || name === "dislikes") {
      setFormData({ ...formData, [name]: value.split(",").map((s) => s.trim()) });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      await axios.put("http://localhost:5000/api/users/preferences", formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("Préférences mises à jour !");
    } catch (err) {
      console.error(err);
      alert("Erreur lors de la mise à jour.");
    }
  };

  return (
      <form onSubmit={handleSubmit} className="space-y-4 text-white max-w-xl mx-auto">
        <div>
          <label>Cuisines préférées (séparées par virgule)</label>
          <input
            type="text"
            name="favoriteCuisines"
            value={formData.favoriteCuisines?.join(", ") || ""}
            onChange={handleChange}
            className="w-full p-2 mt-1 bg-white/10 border border-gray-400 rounded"
          />
        </div>

        <div>
          <label>Allergènes (séparés par virgule)</label>
          <input
            type="text"
            name="allergens"
            value={formData.allergens?.join(", ") || ""}
            onChange={handleChange}
            className="w-full p-2 mt-1 bg-white/10 border border-gray-400 rounded"
          />
        </div>

        <div>
          <label>Ingrédients détestés (séparés par virgule)</label>
          <input
            type="text"
            name="dislikes"
            value={formData.dislikes?.join(", ") || ""}
            onChange={handleChange}
            className="w-full p-2 mt-1 bg-white/10 border border-gray-400 rounded"
          />
        </div>

        <div>
          <label>Profil santé</label>
          <select
            name="healthProfile"
            value={formData.healthProfile}
            onChange={handleChange}
            className="w-full p-2 mt-1 bg-white/10 border border-gray-400 rounded"
          >
            {healthOptions.map((opt) => (
              <option key={opt} value={opt} className="text-black">
                {opt}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          className="mt-4 px-6 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded"
        >
          Enregistrer
        </button>
      </form>
  );
};

export default PreferencesSettings;
