const amcLicenseController = require("../../controllers/AMC/amcLicenseController");
const express = require("express");
const autoWrapRoutes = require("../../../utils/autoWrapRoutes");
const decryptRequest = require("../../middlewares/decryptRequest");
const encryptResponse = require("../../middlewares/encryptResponse");
const router = autoWrapRoutes(express.Router());
const VerifyToken = require("../../middlewares/authMiddleware");

router.post(
  "/getAllLicenses",
  VerifyToken,decryptRequest,encryptResponse,
  amcLicenseController.getLicenseDetails
);
router.post(
  "/addLicense",
  VerifyToken,decryptRequest,encryptResponse,
  amcLicenseController.insertUpdateLicense
);
router.delete(
  "/deleteLicense/:encryptedData",
  VerifyToken,decryptRequest,encryptResponse,
  amcLicenseController.deleteLicense
);
module.exports = router;
