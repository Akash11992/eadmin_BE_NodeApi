const amcContractController = require("../../controllers/AMC/amcContractController");
const express = require("express");
const autoWrapRoutes = require("../../../utils/autoWrapRoutes");
const decryptRequest = require("../../middlewares/decryptRequest");
const encryptResponse = require("../../middlewares/encryptResponse");
const router = autoWrapRoutes(express.Router());
const VerifyToken = require("../../middlewares/authMiddleware");

router.post(
  "/getAllContract",
  VerifyToken,decryptRequest,encryptResponse,
  amcContractController.getContractDetails
);
router.post(
  "/addContract",
  VerifyToken,decryptRequest,encryptResponse,
  amcContractController.insertUpdateContract
);
router.delete(
  "/deleteContract/:encryptedData",
  VerifyToken,decryptRequest,encryptResponse,
  amcContractController.deleteContract
);

module.exports = router;
