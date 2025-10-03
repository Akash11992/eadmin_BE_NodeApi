const amcController = require("../../controllers/AMC/amcController");
const express = require("express");
const autoWrapRoutes = require("../../../utils/autoWrapRoutes");
const decryptRequest = require("../../middlewares/decryptRequest");
const encryptResponse = require("../../middlewares/encryptResponse");
const router = autoWrapRoutes(express.Router());
const VerifyToken = require("../../middlewares/authMiddleware");

router.get("/getDropdown/:type/:id", VerifyToken, amcController.getDropdown);
router.post(
  "/insertUpdateMumAdmin",
  VerifyToken,decryptRequest,encryptResponse,
  amcController.insertUpdateMumAdmin
);
router.post("/getMumAdmin", VerifyToken,decryptRequest,encryptResponse, amcController.getmumAdminDetails);
router.delete("/deleteMumAdmin/:encryptedData", VerifyToken,decryptRequest,encryptResponse, amcController.deleteMumAdmin);
module.exports = router;
