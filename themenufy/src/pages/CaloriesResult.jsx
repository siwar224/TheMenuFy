import React from "react";
import { useLocation } from "react-router-dom";
import PageLayout from "../components/PageLayout";
import BlurContainer from "../components/blurContainer";
import { motion } from "framer-motion";

const CaloriesResult = () => {
  const location = useLocation();
  const { formData, calories, bmi } = location.state || {};

  if (!formData || !calories) {
    return (
      <PageLayout title="Error">
        <div className="text-center p-10 text-white">
          <h2 className="text-2xl mb-4">No data available</h2>
          <p>Please complete the health profile form first</p>
        </div>
      </PageLayout>
    );
  }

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

  return (
    <PageLayout title="Your Calorie Needs">
      <div className="p-4 md:p-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-2xl mx-auto"
        >
          <BlurContainer className="p-6 md:p-8 rounded-3xl">
            <h2 className="text-2xl font-bold text-center mb-6 text-[#FA8072]">
              Your Daily Calorie Recommendation
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="space-y-4">
                <InfoItem label="Age" value={formData.age} />
                <InfoItem label="Gender" value={formData.gender === "male" ? "Male" : "Female"} />
                <InfoItem label="Weight" value={`${formData.weight} kg`} />
                <InfoItem label="Height" value={`${formData.height} cm`} />
              </div>
              <div className="space-y-4">
                <InfoItem label="Activity Level" value={getActivityLevelText(formData.activityLevel)} />
                <InfoItem label="Weight Goal" value={getGoalText(formData.weightGoal)} />
                <InfoItem label="BMI" value={bmi} />
              </div>
            </div>

            <div className="text-center py-6 border-t border-white/20">
              <motion.div 
                className="inline-block"
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring" }}
              >
                <h3 className="text-lg font-semibold mb-2">Recommended Daily Calories</h3>
                <div className="text-4xl font-bold text-[#FFE66D] bg-gradient-to-r from-[#FA8072]/20 to-[#FFA07A]/20 p-4 rounded-lg">
                  {Math.round(calories)} kcal
                </div>
              </motion.div>
            </div>
          </BlurContainer>
        </motion.div>
      </div>
    </PageLayout>
  );
};

const InfoItem = ({ label, value }) => (
  <div className="flex justify-between items-center py-2 border-b border-white/10">
    <span className="text-white/70">{label}</span>
    <span className="font-medium">{value}</span>
  </div>
);

export default CaloriesResult;