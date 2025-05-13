const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema({
<<<<<<< Updated upstream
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
=======
  firstName: { type: String, required: [true, "Le prénom est obligatoire"], trim: true },
lastName: { type: String, required: [true, "Le nom est obligatoire"], trim: true },
email: {
  type: String,
  required: [true, "L'email est obligatoire"],
  unique: true,
  trim: true,
  lowercase: true,
  validate: {
    validator: function(v) {
      return /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(v);
>>>>>>> Stashed changes
    },
    message: "Veuillez entrer un email valide"
  }
},
password: {
  type: String,
  required: [true, "Le mot de passe est obligatoire"],
  minlength: [6, "Le mot de passe doit contenir au moins 6 caractères"]
},

  // 🔐 Auth Providers
  googleId: { type: String, unique: true, sparse: true },
  facebookId: { type: String, unique: true },

  // 🕵️ User Role
  role: {
    type: String,
    enum: ["superadmin", "admin", "user"],
    default: "user",
  },

  // 📸 Profile Media
  profilePic: { type: String, default: "" }, // Cloudinary URL
  coverPic: { type: String, default: "" },   // Cloudinary URL

  // 📅 Metadata
  createdAt: { type: Date, default: Date.now },

  // 🔁 Password Reset
  resetToken: { type: String },
  resetTokenExpiry: { type: Date },

  // 🔐 Two-Factor Auth
  twoFactorEnabled: { type: Boolean, default: false },
  twoFactorSecret: String,

  // 📝 User Posts (if you’re referencing them)
  posts: [{ type: mongoose.Schema.Types.ObjectId, ref: "Post" }],
});

// 🔐 Password hashing before saving
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// 🔍 Method to compare passwords
userSchema.methods.comparePassword = function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
