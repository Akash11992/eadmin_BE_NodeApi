const express = require("express");
const travel_controller = require("../../controllers/TravelManagement/airCarReconcileController");
const path = require("path");
const multer = require("multer");
const fs = require("fs");
const VerifyToken = require("../../middlewares/authMiddleware");
const autoWrapRoutes = require("../../../utils/autoWrapRoutes");
const decryptRequest = require("../../middlewares/decryptRequest");
const encryptResponse = require("../../middlewares/encryptResponse");
const router = autoWrapRoutes(express.Router());
const DIR = path.join(__dirname, "../../uploads/airCarReconcile");

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // Check if the directory exists, if not create it
    if (!fs.existsSync(DIR)) {
      fs.mkdirSync(DIR, { recursive: true });
    }
    cb(null, DIR);
  },
  filename: function (req, file, cb) {
    const modifiedName = file.originalname.replace(/\s+/g, "");
    cb(null, modifiedName);
  },
});

const upload = multer({ storage: storage });

router.post(
  "/reconcileTravelUpload", VerifyToken,
  upload.single("attachment"),decryptRequest,encryptResponse,
  travel_controller.bulkInsertDetails
);

router.post(
  "/getreconcileFileDetails",
  VerifyToken,decryptRequest,encryptResponse,
  travel_controller.getFileDetails
);
router.delete(
  "/deleteReconcileFileDetails/:encryptedData",
  VerifyToken,decryptRequest,encryptResponse,
  travel_controller.deleteFileDetails
);
router.post(
  "/getreconcilerecords",
  VerifyToken,decryptRequest,encryptResponse,
  travel_controller.getReconcileRecords
);
module.exports = router;
