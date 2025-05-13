import React, { useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import PageLayout from "../components/PageLayout";
import BlurContainer from "../components/blurContainer";
import { motion } from "framer-motion";
import QRCode from "react-qr-code";
import { 
  FaWeight, 
  FaRulerVertical, 
  FaBirthdayCake, 
  FaVenusMars, 
  FaRunning, 
  FaBullseye, 
  FaUtensils,
  FaUserMd,
  FaArrowLeft,
  FaHome,
  FaDownload,
  FaExternalLinkAlt
} from "react-icons/fa";
import { GiBodyHeight, GiWeightScale } from "react-icons/gi";
import { MdFitnessCenter, MdOutlineMonitorWeight } from "react-icons/md";
import { BiSolidLeaf } from "react-icons/bi";

const CaloriesResult = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { state } = location;
  const { calories, form } = state || {};
  const qrRef = useRef();

  if (!form || !calories) {
    return (
      <PageLayout title="Error">
        <div className="text-center p-10 text-white">
          <h2 className="text-2xl mb-4">No data available</h2>
          <p>Please complete the health profile form first</p>
          <button
            onClick={() => navigate("/healthyme")}
            className="mt-4 px-4 py-2 bg-[#FA8072] text-white rounded-lg flex items-center justify-center gap-2 mx-auto"
          >
            <FaArrowLeft /> Go to Health Form
          </button>
        </div>
      </PageLayout>
    );
  }

  const calculateBMI = () => {
    if (!form.weight || !form.height) return "N/A";
    const heightInMeters = parseFloat(form.height) / 100;
    const bmiValue = (parseFloat(form.weight) / (heightInMeters * heightInMeters)).toFixed(1);

    if (bmiValue < 18.5) return `${bmiValue} (Underweight)`;
    if (bmiValue < 25) return `${bmiValue} (Normal)`;
    if (bmiValue < 30) return `${bmiValue} (Overweight)`;
    return `${bmiValue} (Obese)`;
  };

  const bmi = calculateBMI();

  const getActivityLevelText = (level) => {
    const levels = {
      sedentary: "Sedentary (little or no exercise)",
      light: "Lightly active (light exercise 1-3 days/week)",
      moderate: "Moderately active (moderate exercise 3-5 days/week)",
      active: "Active (hard exercise 6-7 days/week)",
      "very active": "Very active (very hard exercise & physical job)"
    };
    return levels[level] || level;
  };

  const getGoalText = (goal) => {
    const goals = {
      lose: "Lose weight",
      maintain: "Maintain weight",
      gain: "Gain weight"
    };
    return goals[goal] || goal;
  };

  const handleFindMealKits = () => {
    let minCalories, maxCalories;
    const baseCalories = Math.round(calories);
    
    if (form.weightGoal === "lose") {
      minCalories = baseCalories - 300;
      maxCalories = baseCalories - 100;
    } else if (form.weightGoal === "gain") {
      minCalories = baseCalories + 100;
      maxCalories = baseCalories + 300;
    } else {
      minCalories = baseCalories - 100;
      maxCalories = baseCalories + 100;
    }

    navigate("/kits-repas", {
      state: {
        calorieFilter: {
          min: minCalories,
          max: maxCalories,
          recommended: baseCalories
        },
        fromCalorieCalculator: true
      }
    });
  };

  const qrData = `https://nutrika.fr/?calories=${Math.round(calories)}&bmi=${encodeURIComponent(bmi)}&goal=${form.weightGoal}&activity=${form.activityLevel}`;

  const downloadQRCode = () => {
    const canvas = document.createElement('canvas');
    const svg = qrRef.current.querySelector('svg');
    const svgData = new XMLSerializer().serializeToString(svg);
    const img = new Image();

    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      const link = document.createElement('a');
      link.download = 'Nutritionist-Connection-QR.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    };

    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
  };

  return (
    <PageLayout title="Your Calorie Needs">
      <div className="p-4 md:p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-2xl mx-auto"
        >
          <div className="absolute top-20 left-10 w-16 h-16 bg-[#FA8072]/20 rounded-full blur-xl opacity-70"></div>
          <div className="absolute bottom-40 right-10 w-24 h-24 bg-[#FFE66D]/20 rounded-full blur-xl opacity-70"></div>
          
          <BlurContainer className="p-6 md:p-8 rounded-3xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-16 h-16 border-t-2 border-l-2 border-[#FA8072]/50 rounded-tl-3xl"></div>
            <div className="absolute bottom-0 right-0 w-16 h-16 border-b-2 border-r-2 border-[#FA8072]/50 rounded-br-3xl"></div>
            
            <h2 className="text-2xl font-bold text-center mb-6 text-[#FA8072] flex items-center justify-center gap-2">
              <BiSolidLeaf className="text-[#FFE66D]" />
              Your Daily Calorie Recommendation
              <BiSolidLeaf className="text-[#FFE66D]" />
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="space-y-4">
                <InfoItem 
                  label="Age" 
                  value={form.age} 
                  icon={<FaBirthdayCake className="text-[#FA8072]" />} 
                />
                <InfoItem 
                  label="Gender" 
                  value={form.gender === "male" ? "Male" : "Female"} 
                  icon={<FaVenusMars className="text-[#FA8072]" />} 
                />
                <InfoItem 
                  label="Weight" 
                  value={`${form.weight} kg`} 
                  icon={<GiWeightScale className="text-[#FA8072]" />} 
                />
                <InfoItem 
                  label="Height" 
                  value={`${form.height} cm`} 
                  icon={<GiBodyHeight className="text-[#FA8072]" />} 
                />
              </div>
              <div className="space-y-4">
                <InfoItem 
                  label="Activity Level" 
                  value={getActivityLevelText(form.activityLevel)} 
                  icon={<FaRunning className="text-[#FA8072]" />} 
                />
                <InfoItem 
                  label="Weight Goal" 
                  value={getGoalText(form.weightGoal)} 
                  icon={<MdOutlineMonitorWeight className="text-[#FA8072]" />} 
                />
                <InfoItem 
                  label="BMI" 
                  value={bmi} 
                  icon={<MdFitnessCenter className="text-[#FA8072]" />} 
                />
              </div>
            </div>

            <div className="text-center py-6 border-t border-white/20 relative">
              <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-4 h-4 bg-[#FA8072] rounded-full"></div>
              <div className="absolute -top-2 left-1/4 transform -translate-x-1/2 w-2 h-2 bg-[#FFE66D] rounded-full"></div>
              <div className="absolute -top-2 right-1/4 transform translate-x-1/2 w-2 h-2 bg-[#FFE66D] rounded-full"></div>
              
              <motion.div
                className="inline-block"
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring" }}
              >
                <h3 className="text-lg font-semibold mb-2 flex items-center justify-center gap-2">
                  <FaUtensils className="text-[#FA8072]" />
                  Recommended Daily Calories
                </h3>
                <div className="text-4xl font-bold text-[#FFE66D] bg-gradient-to-r from-[#FA8072]/20 to-[#FFA07A]/20 p-4 rounded-lg mb-2 relative">
                  {Math.round(calories)} kcal
                  <motion.div 
                    className="absolute inset-0 rounded-lg border-2 border-[#FFE66D]/30"
                    animate={{
                      scale: [1, 1.05, 1],
                      opacity: [0.3, 0.5, 0.3]
                    }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  />
                </div>
                <p className="text-sm text-white/70 max-w-md mx-auto">
                  {calories < 1500 ? "Consider consulting a nutritionist for a personalized plan" :
                    calories < 2000 ? "A nutritionist can help optimize your weight loss" :
                      calories < 2500 ? "Maintenance range - a nutritionist can help refine your diet" :
                        "A nutritionist can guide healthy weight gain strategies"}
                </p>
              </motion.div>
            </div>

            <div className="mt-6 text-center">
              <motion.button
                onClick={handleFindMealKits}
                className="w-full px-6 py-3 bg-gradient-to-r from-[#FA8072] to-[#FFA07A] text-white rounded-lg font-medium shadow-lg hover:shadow-xl transition-all mb-4 flex items-center justify-center gap-2"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <FaUtensils />
                Find Meal Kits for My Plan
              </motion.button>
              <p className="text-sm text-white/70">
                We'll show you meal kits that match your calorie needs and weight goals
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-white/10 relative">
              <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-16 h-1 bg-gradient-to-r from-transparent via-[#FA8072] to-transparent"></div>
              
              <h3 className="text-lg font-semibold text-center mb-4 text-[#FA8072] flex items-center justify-center gap-2">
                <FaUserMd />
                Connect with a Nutritionist
              </h3>
              <div className="flex flex-col items-center">
                <div className="text-center mb-4 max-w-md">
                  <p className="text-white/80 mb-2">
                    Scan this QR code to connect with certified nutritionists who can help you reach your health goals.
                  </p>
                </div>
                <motion.div 
                  ref={qrRef} 
                  className="p-4 bg-white rounded-lg shadow-lg mb-4 relative"
                  whileHover={{ y: -5 }}
                >
                  <QRCode
                    value={qrData}
                    size={160}
                    bgColor="#FFFFFF"
                    fgColor="#292F36"
                    level="M"
                  />
                  <div className="text-center mt-2 text-xs text-gray-600">
                    HealthyMe Nutritionist Connect
                  </div>
                  <div className="absolute top-2 left-2 w-2 h-2 border-t-2 border-l-2 border-[#FA8072]"></div>
                  <div className="absolute top-2 right-2 w-2 h-2 border-t-2 border-r-2 border-[#FA8072]"></div>
                  <div className="absolute bottom-2 left-2 w-2 h-2 border-b-2 border-l-2 border-[#FA8072]"></div>
                  <div className="absolute bottom-2 right-2 w-2 h-2 border-b-2 border-r-2 border-[#FA8072]"></div>
                </motion.div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <motion.button
                    onClick={downloadQRCode}
                    className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#cd4e52] to-[#2EC4B6] text-white flex items-center justify-center gap-2"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <FaDownload />
                    Save QR Code
                  </motion.button>
                  <motion.button
                    onClick={() => window.open(qrData, "_blank")}
                    className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#FA8072] to-[#FFA07A] text-white flex items-center justify-center gap-2"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <FaExternalLinkAlt />
                    Visit Portal
                  </motion.button>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row justify-between mt-8 gap-3">
              <motion.button
                onClick={() => navigate("/healthyme")}
                className="px-4 py-2 bg-[#FA8072] text-white rounded-lg flex items-center justify-center gap-2"
                whileHover={{ x: -3 }}
              >
                <FaArrowLeft />
                Back to Form
              </motion.button>
              <motion.button
                onClick={() => navigate("/")}
                className="px-4 py-2 bg-white/10 text-white rounded-lg border border-white/20 flex items-center justify-center gap-2"
                whileHover={{ x: 3 }}
              >
                <FaHome />
                Go to Dashboard
              </motion.button>
            </div>
          </BlurContainer>
        </motion.div>
      </div>
    </PageLayout>
  );
};

const InfoItem = ({ label, value, icon }) => (
  <div className="flex justify-between items-center py-2 border-b border-white/10">
    <div className="flex items-center gap-2 text-white/70">
      {icon}
      <span>{label}</span>
    </div>
    <span className="font-medium">{value}</span>
  </div>
);

export default CaloriesResult;