const travelManagementController = require("../../../controllers/Alert/AlertTravelManagement/alertTravelManagementController");
const express = require("express");
const VerifyToken = require("../../../middlewares/authMiddleware");
const autoWrapRoutes = require("../../../../utils/autoWrapRoutes");
const decryptRequest = require("../../../middlewares/decryptRequest");
const encryptResponse = require("../../../middlewares/encryptResponse");

const router = autoWrapRoutes(express.Router());
router.post(
  "/insertAlertTravelManagement", VerifyToken,decryptRequest,encryptResponse,
  travelManagementController.insertTravelManagement
);
router.post(
  "/getAlertTravelManagement", VerifyToken,decryptRequest,encryptResponse,
  travelManagementController.getDetails
);
router.delete(
  "/deleteAlertTravelManagement/:encryptedData", VerifyToken,decryptRequest,encryptResponse,
  travelManagementController.deleteDetails
);
router.post(
  "/getTravelReportType", VerifyToken,decryptRequest,encryptResponse,
  travelManagementController.getDropdown
);
module.exports = router;