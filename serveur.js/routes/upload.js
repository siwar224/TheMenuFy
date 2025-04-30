const express = require("express");
const router = express.Router();
const { upload, uploadImage ,uploadMealKitImages} = require("../controllers/uploadController");

router.post("/image", upload.single("file"), uploadImage); // ← ICI : "file"
router.post("/upload-images", upload.array("images", 5), uploadMealKitImages);


module.exports = router;
