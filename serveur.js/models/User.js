const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema({
  firstName: { type: String, required: true, trim: true },
  lastName: { type: String, required: true, trim: true },

  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
  },

  password: {
    type: String,
    minlength: 6,
    required: function () {
      return !this.facebookId;
    },
  },

 googleId: { type: String, unique: true, sparse: true },
 facebookId: { type: String, unique: true, sparse: true },

  mealKits: [{ type: mongoose.Schema.Types.ObjectId, ref: 'MealKit' }],
  role: {
    type: String,
    enum: ["superadmin", "admin", "user"],
    default: "user",
  },

  preferences: {
    favoriteCuisines: [{ type: String }],
    allergens: [{ type: String }],
    dislikes: [{ type: String }],
    healthProfile: {
      type: String,
      enum: ["athlete", "diabetic", "allergic", "none"],
      default: "none",
    },
  },
followers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
following: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],



  // 🆕 Personal Information Section
  weight: { type: Number },        // in kilograms
  height: { type: Number },        // in centimeters
  age: { type: Number },
  gender: {
    type: String,
    enum: ["Male", "Female", "Other"],
  },
  isAthletic: { type: Boolean, default: false },

  profilePic: { type: String, default: "" },
  coverPic: { type: String, default: "" },
  createdAt: { type: Date, default: Date.now },
  resetToken: { type: String },
  resetTokenExpiry: { type: Date },
  twoFactorEnabled: { type: Boolean, default: false },
  twoFactorSecret: String,
  posts: [{ type: mongoose.Schema.Types.ObjectId, ref: "Post" }],
});

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.comparePassword = function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
