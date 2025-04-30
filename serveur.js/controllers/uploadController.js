const cloudinary = require("../utils/cloudinary");
const multer = require("multer");
const path = require("path");
const User = require("../models/User");
const jwt = require("jsonwebtoken");

const storage = multer.memoryStorage();
const upload = multer({ storage });

const uploadImage = async (req, res) => {
  try {
    const file = req.file;
    const { type } = req.body; // should be either 'profile' or 'cover'

    if (!file) return res.status(400).json({ error: "No file uploaded" });
    if (!type || !["profile", "cover"].includes(type))
      return res.status(400).json({ error: "Invalid or missing type" });

    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ error: "No token provided" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.id;

    const streamUpload = (fileBuffer) => {
      return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: "MealEase" },
          (error, result) => {
            if (result) resolve(result);
            else reject(error);
          }
        );
        stream.end(fileBuffer);
      });
    };

    const result = await streamUpload(file.buffer);

    const fieldToUpdate = type === "cover" ? "coverPic" : "profilePic";
    const user = await User.findByIdAndUpdate(
      userId,
      { [fieldToUpdate]: result.secure_url },
      { new: true }
    );

    res.status(200).json({
      url: result.secure_url,
      message: `${fieldToUpdate} updated successfully`,
      user,
    });
  } catch (error) {
    console.error("Upload error:", error);
    res.status(500).json({ error: error.message });
  }
};

const uploadMealKitImages = async (req, res) => {
  try {
    const files = req.files; // Utilisation de files au lieu de file pour gérer plusieurs images
    const { mealKitId } = req.body; // Assurez-vous de recevoir l'ID du mealKit dans le corps de la requête

    if (!files || files.length === 0) {
      return res.status(400).json({ error: "No files uploaded" });
    }

    // Fonction d'upload vers Cloudinary pour chaque image
    const uploadImageToCloudinary = (fileBuffer) => {
      return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: "MealEase/mealKits" }, // Dossier spécifique pour les meal kits
          (error, result) => {
            if (result) resolve(result.secure_url);
            else reject(error);
          }
        );
        stream.end(fileBuffer);
      });
    };

    // Pour chaque fichier téléchargé, envoyer à Cloudinary
    const imageUrls = [];
    for (let file of files) {
      const url = await uploadImageToCloudinary(file.buffer);
      imageUrls.push(url);
    }

    // Trouver le MealKit et ajouter les URLs des images
    const mealKit = await MealKit.findByIdAndUpdate(
      mealKitId,
      { $push: { images: { $each: imageUrls } } }, // Ajoute les nouvelles images à l'array "images"
      { new: true }
    );

    // Répondre avec le MealKit mis à jour
    res.status(200).json({
      message: "Images uploaded successfully",
      mealKit
    });
  } catch (error) {
    console.error("Upload error:", error);
    res.status(500).json({ error: error.message });
  }
};

module.exports = { upload, uploadImage ,uploadMealKitImages};
