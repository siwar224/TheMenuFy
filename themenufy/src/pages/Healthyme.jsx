import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { useNavigate, useLocation } from "react-router-dom";
import PageLayout from "../components/PageLayout";
import BlurContainer from "../components/blurContainer";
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
        text: location.state.message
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
    return (parseFloat(form.weight) / (heightInMeters * heightInMeters)).toFixed(1);
  };

  const validateForm = () => {
    if (!form.age || !form.weight || !form.height) {
      return "Please fill all required fields";
    }
    if (form.age < 18) return "You must be at least 18 years old";
    if (form.weight < 30 || form.weight > 300) return "Please enter a valid weight (30-300kg)";
    if (form.height < 100 || form.height > 250) return "Please enter a valid height (100-250cm)";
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
    setMessage({ type: "info", text: "Calculating your calories..." });

    try {
      const token = localStorage.getItem("token");
      const userId = localStorage.getItem("userId");

      const response = await fetch('http://localhost:5000/api/calculate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          userId,
          ...form
        })
      });

      if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("userId");
        throw new Error("Session expired. Please login again.");
      }

      if (!response.ok) {
        throw new Error("Calculation failed. Please try again.");
      }

      const data = await response.json();
      
      navigate("/result", { 
        state: { 
          calories: data.calories,
          form: form 
        } 
      });
      
    } catch (error) {
      setMessage({ type: "error", text: error.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderCharacterWithMeasurements = () => {
    const height = parseFloat(form.height) || 170;
    const weight = parseFloat(form.weight) || 65;
    const bmi = calculateBMI();

    // Ruler calculations
    const rulerHeight = 240; // matches character height
    const rulerMarkers = [];
    for (let cm = 100; cm <= 250; cm += 10) {
      const position = ((250 - cm) / 150) * rulerHeight;
      rulerMarkers.push({ cm, position });
    }

    // Find closest marker for current height
    const currentHeightMarker = rulerMarkers.reduce((prev, curr) => 
      Math.abs(curr.cm - height) < Math.abs(prev.cm - height) ? curr : prev
    );

    return (
      <div className="flex items-start">
        {/* Ruler - Fixed Position */}
        {showRuler && (
          <motion.div 
            className="h-[240px] w-10 bg-white/20 rounded-lg mr-4 relative"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            {rulerMarkers.map((marker) => (
              <div 
                key={marker.cm}
                className="absolute left-0 right-0 flex items-center"
                style={{ top: `${marker.position}px` }}
              >
                <div className="w-6 h-px bg-white/70"></div>
                <span className="ml-2 text-xs text-white">
                  {marker.cm}cm
                </span>
              </div>
            ))}
            <motion.div
              className="absolute right-0 h-px w-16 bg-[#FF6B6B]"
              style={{ top: `${currentHeightMarker.position}px` }}
            >
              <span className="absolute -left-6 top-1/2 transform -translate-y-1/2 text-xs text-[#FF6B6B] font-bold">
                {height}cm
              </span>
            </motion.div>
          </motion.div>
        )}

        {/* Character Container */}
        <div className="relative">
          {/* Weight Indicator */}
          {showWeightScale && (
            <motion.div
              className="absolute -bottom-8 left-0 right-0 bg-white/10 rounded-lg p-2"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
            >
              <div className="w-full bg-gray-600/20 rounded-full h-3">
                <div 
                  className="bg-gradient-to-r from-[#4ECDC4] to-[#FF6B6B] h-3 rounded-full"
                  style={{ 
                    width: `${Math.min(100, (weight / 150) * 100)}%`,
                  }}
                ></div>
              </div>
              <div className="text-center mt-1">
                <span className="text-xs text-white font-medium">
                  {weight} kg
                </span>
              </div>
            </motion.div>
          )}

          {/* Animated Character */}
          <motion.svg
            viewBox="0 0 120 240"
            className="h-[240px]"
            preserveAspectRatio="xMidYMid meet"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 100 }}
          >
            {/* Body */}
            <path
              d="M60 62 L60 130"
              stroke={form.gender === "male" ? "#4682B4" : "#FF6B8B"}
              strokeWidth="14"
              strokeLinecap="round"
            />
            
            {/* Head */}
            <ellipse cx="60" cy="40" rx="18" ry="22" fill="#FFD1A4" />
            
            {/* Gender-specific features */}
            {form.gender === "female" && (
              <>
                <path d="M40 25 Q60 0 80 25 Q100 50 80 70 Q60 90 40 70 Q20 50 40 25" fill="#5D4037" />
                <path d="M40 70 Q60 80 80 70 L80 40 Q60 30 40 40 Z" fill="#5D4037" />
                <path d="M45 80 Q60 90 75 80" stroke="#FFF" strokeWidth="2" fill="none" />
              </>
            )}
            
            {/* Face */}
            <circle cx="50" cy="35" r="3" fill="#333" />
            <circle cx="70" cy="35" r="3" fill="#333" />
            <path d="M50 50 Q60 58 70 50" stroke="#333" fill="none" strokeWidth="2" />
            
            {/* Arms */}
            <path d="M60 80 L30 90" stroke={form.gender === "male" ? "#4682B4" : "#FF6B8B"} strokeWidth="10" />
            <path d="M60 80 L90 90" stroke={form.gender === "male" ? "#4682B4" : "#FF6B8B"} strokeWidth="10" />
            
            {/* Legs */}
            <path d="M60 130 L45 180" stroke="#1E90FF" strokeWidth="12" />
            <path d="M60 130 L75 180" stroke="#1E90FF" strokeWidth="12" />
          </motion.svg>

          {/* BMI Indicator */}
          {bmi && (
            <motion.div
              className="absolute -bottom-8 left-0 right-0 text-center"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
            >
              <span className="inline-block text-sm bg-black/50 text-white px-3 py-1 rounded-full">
                BMI: {bmi}
              </span>
            </motion.div>
          )}
        </div>
      </div>
    );
  };

  const InputField = ({ label, name, type, value, onChange, icon, placeholder, required, min, max, step }) => (
    <div className="space-y-2">
      <label htmlFor={name} className="block text-sm font-medium text-white/80 flex items-center">
        {icon && <span className="mr-2 text-[#FA8072]">{icon}</span>}
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <div className="relative">
        <input
          type={type}
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          onFocus={() => handleInputFocus(name)}
          onBlur={handleInputBlur}
          placeholder={placeholder}
          className="w-full p-4 text-lg rounded-xl bg-white/10 text-white border-2 border-white/20 placeholder-white/50 focus:border-[#FA8072]/80 focus:outline-none transition-all pl-12"
          required={required}
          min={min}
          max={max}
          step={step}
        />
        <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-[#FA8072]/80 text-xl">
          {icon}
        </div>
      </div>
    </div>
  );

  const SelectField = ({ label, name, value, onChange, icon, options }) => (
    <div className="space-y-2">
      <label htmlFor={name} className="block text-sm font-medium text-white/80 flex items-center">
        {icon && <span className="mr-2 text-[#FA8072]">{icon}</span>}
        {label}
      </label>
      <div className="relative">
        <select
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          className="w-full p-4 text-lg rounded-xl bg-white/10 text-white border-2 border-white/20 focus:border-[#FA8072]/80 focus:outline-none appearance-none pl-12 pr-10"
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-[#FA8072]/80 text-xl">
          {icon}
        </div>
        <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white/60">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
    </div>
  );

  return (
    <PageLayout title="Healthy Me!">
      {isSubmitting && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-xl text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#FA8072] mx-auto mb-4"></div>
            <p className="text-gray-800">Calculating your perfect nutrition plan...</p>
          </div>
        </div>
      )}
      
      <div className="p-4 md:p-8 min-h-screen" style={{ backgroundColor: colors.background }}>
        <div className="text-center mb-8">
          <motion.h1
            className="text-3xl md:text-4xl font-bold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-[#FA8072] to-[#FFA07A]"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            Health Profile
          </motion.h1>
          <motion.p
            className="text-gray-400"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            This information helps personalize your nutritional program.
          </motion.p>
        </div>

        <main className="flex flex-col lg:flex-row items-center justify-center gap-8">
          <div className="w-full lg:w-96 flex justify-center min-h-[300px]">
            {showCharacter ? (
              <motion.div
                className="relative"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
              >
                {renderCharacterWithMeasurements()}
              </motion.div>
            ) : (
              <motion.img
                src={healthImage}
                alt="Health"
                className="rounded-3xl shadow-lg w-full max-w-md"
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
              />
            )}
          </div>

          <motion.div
            className="w-full max-w-xl"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <BlurContainer className="w-full p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-lg shadow-2xl border border-white/30">
              <div className="space-y-5">
                {message.text && (
                  <motion.div
                    className={`p-3 rounded-lg text-center font-medium ${
                      message.type === "success"
                        ? "bg-green-500/10 text-green-500"
                        : message.type === "error"
                        ? "bg-red-500/10 text-red-500"
                        : "bg-blue-500/10 text-blue-500"
                    }`}
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    {message.text}
                  </motion.div>
                )}

                <form className="space-y-5" onSubmit={handleSubmit}>
                  <InputField
                    label="Age"
                    name="age"
                    type="number"
                    icon={<FaBirthdayCake />}
                    value={form.age}
                    onChange={handleChange}
                    placeholder="Enter your age"
                    required
                    min="18"
                    max="120"
                  />

                  <SelectField
                    label="Gender"
                    name="gender"
                    value={form.gender}
                    onChange={handleChange}
                    icon={<FaVenusMars />}
                    options={[
                      { value: "female", label: "Female" },
                      { value: "male", label: "Male" },
                    ]}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <InputField
                      label="Weight (kg)"
                      name="weight"
                      type="number"
                      icon={<FaWeight />}
                      value={form.weight}
                      onChange={handleChange}
                      placeholder="Weight in kg"
                      required
                      min="30"
                      max="300"
                      step="0.1"
                    />

                    <InputField
                      label="Height (cm)"
                      name="height"
                      type="number"
                      icon={<FaRulerVertical />}
                      value={form.height}
                      onChange={handleChange}
                      placeholder="Height in cm"
                      required
                      min="100"
                      max="250"
                    />
                  </div>

                  <SelectField
                    label="Activity Level"
                    name="activityLevel"
                    value={form.activityLevel}
                    onChange={handleChange}
                    icon={<FaRunning />}
                    options={[
                      { value: "sedentary", label: "Sedentary (little or no exercise)" },
                      { value: "light", label: "Lightly active (light exercise 1-3 days/week)" },
                      { value: "moderate", label: "Moderately active (moderate exercise 3-5 days/week)" },
                      { value: "active", label: "Active (hard exercise 6-7 days/week)" },
                      { value: "very active", label: "Very active (very hard exercise & physical job)" },
                    ]}
                  />

                  <SelectField
                    label="Weight Goal"
                    name="weightGoal"
                    value={form.weightGoal}
                    onChange={handleChange}
                    options={[
                      { value: "lose", label: "Lose weight" },
                      { value: "maintain", label: "Maintain weight" },
                      { value: "gain", label: "Gain weight" },
                    ]}
                  />

                  <motion.button
                    type="submit"
                    className="w-full flex items-center justify-center px-8 py-4 text-lg rounded-lg font-medium transition-all bg-gradient-to-r from-[#FA8072] to-[#FFA07A] hover:from-[#E57373] hover:to-[#FA8072] text-white shadow-lg shadow-[#FA8072]/30"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Processing...
                      </>
                    ) : (
                      <>
                        <svg
                          className="h-5 w-5 mr-2"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                        Save Profile
                      </>
                    )}
                  </motion.button>
                </form>
              </div>
            </BlurContainer>
          </motion.div>
        </main>
      </div>
    </PageLayout>
  );
};

export default HealthProfileForm;