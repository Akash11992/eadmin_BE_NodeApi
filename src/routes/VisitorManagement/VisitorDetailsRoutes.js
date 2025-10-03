const express = require("express");
const autoWrapRoutes = require("../../../utils/autoWrapRoutes");
const decryptRequest = require("../../middlewares/decryptRequest");
const encryptResponse = require("../../middlewares/encryptResponse");
const router = autoWrapRoutes(express.Router());
const VerifyToken = require("../../middlewares/authMiddleware");
const {
  createVisitorDetails,
  getVisitorDetailslist,
  updateVisitorsDetails,
  deleteVisitor,
  getVisitorByContact,
} = require("../../controllers/VisitorManagement/VisitorDetailsController");

router.post("/visitors", VerifyToken,decryptRequest,encryptResponse, createVisitorDetails);
router.post("/getvisitors", VerifyToken,decryptRequest,encryptResponse, getVisitorDetailslist);
router.post("/updatevisitors", VerifyToken,decryptRequest,encryptResponse, updateVisitorsDetails);
router.put("/deletevisitor/:encryptedData", VerifyToken,decryptRequest,encryptResponse, deleteVisitor);
router.post("/visitorcontact/:encryptedData", VerifyToken,decryptRequest,encryptResponse, getVisitorByContact);
module.exports = router;
