const mongoose = require("mongoose");

const healthProfileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  
  age: { type: Number, required: true },
  gender: { type: String, enum: ["male", "female"], required: true },
  weight: { type: Number, required: true }, // en kg
  height: { type: Number, required: true }, // en cm

  activityLevel: { 
    type: String,
    enum: ["sedentary", "light", "moderate", "active", "very active"],
    required: true
  },

  weightGoal: { 
    type: String,
    enum: ["lose", "maintain", "gain"],
    required: true 
  },

  dailyCalories: { type: Number }, // auto-calculé après

  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("HealthProfile", healthProfileSchema);
