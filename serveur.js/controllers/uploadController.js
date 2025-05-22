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
    const { mealKitId } = req.body;
    const images = req.files?.images || []; // Images générales
    const stepImages = req.files?.stepImages || {}; // Images des étapes groupées par étape

    if (images.length === 0 && Object.keys(stepImages).length === 0) {
      return res.status(400).json({ error: "No files uploaded" });
    }

    const uploadImageToCloudinary = (fileBuffer, folder = "MealEase/mealKits") => {
      return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder },
          (error, result) => {
            if (result) resolve(result.secure_url);
            else reject(error);
          }
        );
        stream.end(fileBuffer);
      });
    };

    // Upload des images générales
    const generalImageUrls = [];
    for (const file of images) {
      const url = await uploadImageToCloudinary(file.buffer, "MealEase/mealKits");
      generalImageUrls.push(url);
    }

    // Récupérer le mealKit existant
    const mealKit = await MealKit.findById(mealKitId);
    if (!mealKit) {
      return res.status(404).json({ error: "MealKit not found" });
    }

    // Ajouter les images générales
    if (generalImageUrls.length > 0) {
      mealKit.images.push(...generalImageUrls);
    }

    // Upload et assignation des images pour chaque étape
    for (const [index, files] of Object.entries(stepImages)) {
      const stepIndex = parseInt(index, 10);
      const step = mealKit.recipeSteps[stepIndex];

      if (!step) continue;

      const uploadedUrls = [];
      for (const file of files) {
        const url = await uploadImageToCloudinary(file.buffer, `MealEase/mealKits/steps/step${stepIndex + 1}`);
        uploadedUrls.push(url);
      }

      // Vérifier la limite de 5 images par étape
      if ((step.images?.length || 0) + uploadedUrls.length > 5) {
        return res.status(400).json({
          error: `Too many images for step ${stepIndex + 1}. Max 5 allowed.`,
        });
      }

      // Ajouter les nouvelles images
      step.images = [...(step.images || []), ...uploadedUrls];
    }

    await mealKit.save();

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
