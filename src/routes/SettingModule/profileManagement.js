const express = require("express");
const autoWrapRoutes = require("../../../utils/autoWrapRoutes");
const profileValidator = require("../../validators/profileValidator");
const validateRequest = require("../../middlewares/validatorMiddleware");
const router = autoWrapRoutes(express.Router());
const decryptRequest = require("../../middlewares/decryptRequest");
const encryptResponse = require("../../middlewares/encryptResponse");
const VerifyToken = require("../../middlewares/authMiddleware");
const { getProfileOverview, editProfile } = require("../../controllers/SettingModules/profileManangement");

router.get(
  "/profiledetails",
  VerifyToken,
  decryptRequest,
  encryptResponse,
  getProfileOverview
);
router.post(
  "/edit-profile",
  VerifyToken,
  decryptRequest,
  validateRequest(profileValidator),
  encryptResponse,
  editProfile
);

module.exports = router;
