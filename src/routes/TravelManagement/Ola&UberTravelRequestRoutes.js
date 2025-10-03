const express = require("express");
const VerifyToken = require("../../middlewares/authMiddleware");
const multer = require('multer');
const path = require('path');
const OlaUberTravelRequestController = require('../../controllers/TravelManagement/Ola&UberTravelRequestController');
const autoWrapRoutes = require("../../../utils/autoWrapRoutes");
const decryptRequest = require("../../middlewares/decryptRequest");
const encryptResponse = require("../../middlewares/encryptResponse");
const router = autoWrapRoutes(express.Router());
const DIR1 = path.join(__dirname, "../../uploads/travel_ola_details");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, DIR1);
  },
  filename: (req, file, cb) => {
    cb(null, file.originalname);
  },
});

const upload = multer({ storage: storage });

router.post("/olaupload", VerifyToken, upload.array("files"),decryptRequest,encryptResponse, OlaUberTravelRequestController.OlaUberTravelRequestDetails);
router.post("/getOlalogfilesummary", VerifyToken,decryptRequest,encryptResponse, OlaUberTravelRequestController.getOlaLogFileSummaryDetails);
router.get("/getOlatripBookings", VerifyToken,decryptRequest,encryptResponse, OlaUberTravelRequestController.getOlatripBookingsDetails);
router.post("/getOlaFilelog", VerifyToken,decryptRequest,encryptResponse, OlaUberTravelRequestController.getOlaFileLogDetails);
router.delete("/deleteOlaFilelog/:encryptedData", VerifyToken,decryptRequest,encryptResponse, OlaUberTravelRequestController.deleteOlaFileDetails);
router.post("/getUberPaymentsummary", VerifyToken,decryptRequest,encryptResponse, OlaUberTravelRequestController.getPaymentSummaryReportDetails);
router.post("/getOlaUberSummayMapping", VerifyToken,decryptRequest,encryptResponse, OlaUberTravelRequestController.getOlaUberMailMapping);
router.post("/updateOlaUberSummayMapping", VerifyToken,decryptRequest,encryptResponse, OlaUberTravelRequestController.insertOlaUberSummaryMail);
router.post("/getMappedSummaryID", VerifyToken,decryptRequest,encryptResponse, OlaUberTravelRequestController.getMappedId);
router.get("/getApprovalSummary/:id/:status/:remark/:created_by", OlaUberTravelRequestController.hodApproval);
module.exports = router;