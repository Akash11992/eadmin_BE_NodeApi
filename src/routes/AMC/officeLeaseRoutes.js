const officeLeaseController = require("../../controllers/AMC/officeLeaseController");
const express = require("express");
const autoWrapRoutes = require("../../../utils/autoWrapRoutes");
const decryptRequest = require("../../middlewares/decryptRequest");
const encryptResponse = require("../../middlewares/encryptResponse");
const router = autoWrapRoutes(express.Router());
const VerifyToken = require("../../middlewares/authMiddleware");

router.post(
  "/addOffcieLease",
  VerifyToken,decryptRequest,encryptResponse,
  officeLeaseController.insertUpdateLease
);
router.post(
  "/getOffcieLease",
  VerifyToken,decryptRequest,encryptResponse,
  officeLeaseController.getLeaseDetails
);
router.delete(
  "/deleteLease/:encryptedData",
  VerifyToken,decryptRequest,encryptResponse,
  officeLeaseController.deleteLease
);
module.exports = router;
