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

module.exports = { upload, uploadImage };
