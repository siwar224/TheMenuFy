import React, { useState, useEffect } from "react";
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
  const [characterSize, setCharacterSize] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Check for redirect message (like after login)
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
      const heightRatio = parseFloat(form.height) / 175;
      const weightRatio = parseFloat(form.weight) / 70;
      setCharacterSize(0.8 + (heightRatio * 0.2) + (weightRatio * 0.1));
    } else {
      setShowCharacter(false);
    }
  }, [form.weight, form.height]);

  const calculateBMI = () => {
    if (!form.weight || !form.height) return null;
    const heightInMeters = parseFloat(form.height) / 100;
    return (parseFloat(form.weight) / (heightInMeters * heightInMeters)).toFixed(1);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Basic validation
    if (!form.age || !form.weight || !form.height) {
      setMessage({ type: "error", text: "Please fill all required fields" });
      setIsSubmitting(false);
      return;
    }
    
    try {
      setMessage({ type: "info", text: "Calculating your calories..." });
    
      const token = localStorage.getItem("token");
      const userId = localStorage.getItem("userId");
    
      if (!token || !userId) {
        // Clear invalid storage and redirect
        localStorage.removeItem("token");
        localStorage.removeItem("userId");
        throw new Error("Please login to continue");
      }
    
      // Add Authorization header to your request
      const response = await fetch('/api/calculate-calories', {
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
        // Token is invalid - clear storage and prompt login
        localStorage.removeItem("token");
        localStorage.removeItem("userId");
        throw new Error("Session expired. Please login again.");
      }
    
      if (!response.ok) {
        throw new Error("Calculation failed. Please try again.");
      }
    
      const data = await response.json();
      // Handle successful response...
    
    } catch (error) {
      setMessage({ type: "error", text: error.message });
      setIsSubmitting(false);
    
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <PageLayout title="Healthy Me!">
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

        <main className="flex flex-col lg:flex-row items-center justify-center gap-10">
          <div className="w-80 hidden lg:flex items-center justify-center min-h-[300px]">
            {showCharacter ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ 
                  opacity: 1, 
                  scale: characterSize,
                  width: `${120 * characterSize}px`,
                  height: `${240 * characterSize}px`
                }}
                transition={{ 
                  duration: 0.5, 
                  type: "spring", 
                  damping: 10,
                  stiffness: 100
                }}
                className="relative flex flex-col items-center"
              >
                <svg 
                  viewBox="0 0 120 240" 
                  className="w-full h-full"
                  preserveAspectRatio="xMidYMid meet"
                >
                  {/* Head */}
                  <ellipse cx="60" cy="40" rx="18" ry="22" fill="#FFD1A4" />
                  
                  {/* Hair for female */}
                  {form.gender === "female" && (
                    <>
                      <path 
                        d="M40 25 Q60 0 80 25 Q100 50 80 70 Q60 90 40 70 Q20 50 40 25"
                        fill="#5D4037"
                      />
                      <path 
                        d="M40 70 Q60 80 80 70 L80 40 Q60 30 40 40 Z"
                        fill="#5D4037"
                      />
                    </>
                  )}
                  
                  {/* Face */}
                  <circle cx="50" cy="35" r="3" fill="#333" />
                  <circle cx="70" cy="35" r="3" fill="#333" />
                  <path 
                    d="M50 50 Q60 58 70 50" 
                    stroke="#333" 
                    fill="transparent" 
                    strokeWidth="2" 
                  />
                  
                  {/* Body - Different color by gender */}
                  <path 
                    d="M60 62 L60 130" 
                    stroke={form.gender === "male" ? "#4682B4" : "#FF6B8B"} 
                    strokeWidth="14" 
                    strokeLinecap="round" 
                  />
                  
                  {/* Feminine clothing detail */}
                  {form.gender === "female" && (
                    <path 
                      d="M45 80 Q60 90 75 80" 
                      stroke="#FFF" 
                      strokeWidth="2" 
                      fill="transparent"
                    />
                  )}
                  
                  {/* Arms */}
                  <path 
                    d="M60 80 L30 90" 
                    stroke={form.gender === "male" ? "#4682B4" : "#FF6B8B"} 
                    strokeWidth="10" 
                    strokeLinecap="round" 
                  />
                  <path 
                    d="M60 80 L90 90" 
                    stroke={form.gender === "male" ? "#4682B4" : "#FF6B8B"} 
                    strokeWidth="10" 
                    strokeLinecap="round" 
                  />
                  
                  {/* Legs */}
                  <path 
                    d="M60 130 L45 180" 
                    stroke="#1E90FF" 
                    strokeWidth="12" 
                    strokeLinecap="round" 
                  />
                  <path 
                    d="M60 130 L75 180" 
                    stroke="#1E90FF" 
                    strokeWidth="12" 
                    strokeLinecap="round" 
                  />
                  
                  {/* Measurement indicators */}
                  <line x1="10" y1="180" x2="110" y2="180" stroke="#FFF" strokeWidth="2" strokeDasharray="5,5" />
                  <text x="60" y="200" textAnchor="middle" fill="#FFF" fontSize="12" fontFamily="Arial">
                    {form.height}cm
                  </text>
                  <rect x="20" y="210" width="80" height="15" rx="5" fill="#FF6B6B" />
                  <text x="60" y="222" textAnchor="middle" fill="#FFF" fontSize="10" fontFamily="Arial">
                    {form.weight}kg
                  </text>
                </svg>
                
                {/* BMI indicator */}
                <div className="absolute -bottom-8 left-0 right-0 text-center">
                  <motion.span 
                    className="text-white text-sm bg-black/50 px-3 py-1 rounded-full inline-block"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.5 }}
                  >
                    BMI: {calculateBMI()}
                  </motion.span>
                </div>
              </motion.div>
            ) : (
              <motion.img
                src={healthImage}
                alt="Health"
                className="rounded-3xl shadow-lg w-full"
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
            <BlurContainer className="w-full p-8 sm:p-10 rounded-3xl bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-lg shadow-2xl border border-white/30">
              <div className="space-y-6">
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
                    min="1"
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

                  <div className="grid grid-cols-2 gap-4">
                    <InputField
                      label="Weight (kg)"
                      name="weight"
                      type="number"
                      icon={<FaWeight />}
                      value={form.weight}
                      onChange={handleChange}
                      placeholder="Weight in kg"
                      required
                      min="1"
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
                      min="50"
                      max="300"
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
                    className="w-full flex items-center justify-center px-8 py-3 rounded-lg font-medium transition-all bg-gradient-to-r from-[#FA8072] to-[#FFA07A] hover:from-[#E57373] hover:to-[#FA8072] text-white shadow-lg shadow-[#FA8072]/30"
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

// Sub-components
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
        placeholder={placeholder}
        className="w-full p-3 rounded-xl bg-white/10 text-white border border-white/20 placeholder-white/50 focus:ring-2 focus:ring-[#FA8072]/50 focus:outline-none transition-all hover:border-white/40 pl-10"
        required={required}
        min={min}
        max={max}
        step={step}
      />
      <div className="absolute left-3 top-3 text-[#FA8072]/60">{icon}</div>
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
        className="w-full p-3 rounded-xl bg-white/10 text-white border border-white/20 placeholder-white/50 focus:ring-2 focus:ring-[#FA8072]/50 focus:outline-none transition-all hover:border-white/40 pl-10 appearance-none"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {icon && <div className="absolute left-3 top-3 text-[#FA8072]/60">{icon}</div>}
      <div className="absolute right-3 top-3 text-white/60">
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </div>
  </div>
);

export default HealthProfileForm;