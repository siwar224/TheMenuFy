// pages/healthyme.jsx
import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { useNavigate, useLocation } from "react-router-dom";
import PageLayout from "../components/PageLayout";
import {
  FaWeight,
  FaRulerVertical,
  FaRunning,
  FaVenusMars,
  FaBirthdayCake,
} from "react-icons/fa";
import healthImage from "../assets/health-illustration.jpg";

const HealthProfileForm = () => {
  const colors = {
    primary: "#FF6B6B",
    secondary: "#4ECDC4",
    accent: "#FFE66D",
    dark: "#292F36",
    light: "#F7FFF7",
    background: "transparent",
    warning: "#FF9F1C",
    success: "#2EC4B6",
  };

  const [form, setForm] = useState({
    age: "",
    gender: "female",
    weight: "",
    height: "",
    activityLevel: "sedentary",
    weightGoal: "maintain",
  });

  const [message, setMessage] = useState({ type: "", text: "" });
  const [showCharacter, setShowCharacter] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showRuler, setShowRuler] = useState(false);
  const [showWeightScale, setShowWeightScale] = useState(false);
  const rulerRef = useRef(null);

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.state?.message) {
      setMessage({
        type: "info",
        text: location.state.message,
      });
    }
  }, [location]);

  useEffect(() => {
    if (form.weight && form.height) {
      setShowCharacter(true);
    } else {
      setShowCharacter(false);
    }
  }, [form.weight, form.height]);

  const calculateBMI = () => {
    if (!form.weight || !form.height) return null;
    const heightInMeters = parseFloat(form.height) / 100;
    return (
      parseFloat(form.weight) /
      (heightInMeters * heightInMeters)
    ).toFixed(1);
  };

  const validateForm = () => {
    if (!form.age || !form.weight || !form.height) {
      return "Please fill all required fields";
    }
    if (form.age < 18) return "You must be at least 18 years old";
    if (form.weight < 30 || form.weight > 300)
      return "Please enter a valid weight (30-300kg)";
    if (form.height < 100 || form.height > 250)
      return "Please enter a valid height (100-250cm)";
    return null;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleInputFocus = (name) => {
    if (name === "height") {
      setShowRuler(true);
      setShowWeightScale(false);
    } else if (name === "weight") {
      setShowWeightScale(true);
      setShowRuler(false);
    }
  };

  const handleInputBlur = () => {
    setShowRuler(false);
    setShowWeightScale(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationError = validateForm();
    if (validationError) {
      setMessage({ type: "error", text: validationError });
      return;
    }

    setIsSubmitting(true);
    setMessage({ type: "info", text: "Saving your profile..." });

    try {
      const token = localStorage.getItem("token");

const response = await fetch("http://localhost:5000/api/health", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ ...form }), // Ne pas inclure userId
});


      if (!response.ok) throw new Error("Échec de l'enregistrement du profil santé");

      const data = await response.json();

navigate("/result", {
  state: {
    calories: data.calories,
    form,
  },
});

    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <PageLayout title="Healthy Me!">
      <div className="p-4 max-w-xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-4">Profil Santé</h1>

        {message.text && (
          <p
            className={`mb-4 p-2 rounded text-center text-white ${
              message.type === "error"
                ? "bg-red-500"
                : message.type === "success"
                ? "bg-green-500"
                : "bg-blue-500"
            }`}
          >
            {message.text}
          </p>
        )}

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="text-white block mb-1">Âge *</label>
            <input
              name="age"
              type="number"
              value={form.age}
              onChange={handleChange}
              className="w-full p-2 rounded bg-white/10 text-white"
              min="18"
              required
            />
          </div>

          <div>
            <label className="text-white block mb-1">Genre *</label>
            <select
              name="gender"
              value={form.gender}
              onChange={handleChange}
              className="w-full p-2 rounded bg-white/10 text-white"
            >
              <option value="female">Femme</option>
              <option value="male">Homme</option>
            </select>
          </div>

          <div>
            <label className="text-white block mb-1">Poids (kg) *</label>
            <input
              name="weight"
              type="number"
              value={form.weight}
              onChange={handleChange}
              className="w-full p-2 rounded bg-white/10 text-white"
              required
              min="30"
              max="300"
              step="0.1"
            />
          </div>

          <div>
            <label className="text-white block mb-1">Taille (cm) *</label>
            <input
              name="height"
              type="number"
              value={form.height}
              onChange={handleChange}
              className="w-full p-2 rounded bg-white/10 text-white"
              required
              min="100"
              max="250"
            />
          </div>

          <div>
            <label className="text-white block mb-1">Niveau d'activité *</label>
            <select
              name="activityLevel"
              value={form.activityLevel}
              onChange={handleChange}
              className="w-full p-2 rounded bg-white/10 text-white"
            >
              <option value="sedentary">Sédentaire</option>
              <option value="light">Légèrement actif</option>
              <option value="moderate">Modérément actif</option>
              <option value="active">Actif</option>
              <option value="very active">Très actif</option>
            </select>
          </div>

          <div>
            <label className="text-white block mb-1">Objectif de poids *</label>
            <select
              name="weightGoal"
              value={form.weightGoal}
              onChange={handleChange}
              className="w-full p-2 rounded bg-white/10 text-white"
            >
              <option value="lose">Perdre du poids</option>
              <option value="maintain">Maintenir</option>
              <option value="gain">Prendre du poids</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2 bg-[#FA8072] text-white rounded hover:bg-[#f26b5a]"
          >
            {isSubmitting ? "Enregistrement..." : "Enregistrer mon profil"}
          </button>
        </form>
      </div>
    </PageLayout>
  );
};

export default HealthProfileForm;