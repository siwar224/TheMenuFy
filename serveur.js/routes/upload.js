const express = require("express");
const router = express.Router();
const { upload, uploadImage } = require("../controllers/uploadController");

router.post("/image", upload.single("file"), uploadImage); // ← ICI : "file"


module.exports = router;
