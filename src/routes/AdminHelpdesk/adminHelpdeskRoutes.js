const express = require("express");
const adminHelpdeskController = require("../../controllers/AdminHelpdesk/adminHelpdeskController");
const VerifyToken = require("../../middlewares/authMiddleware");
const autoWrapRoutes = require("../../../utils/autoWrapRoutes");
const decryptRequest = require("../../middlewares/decryptRequest");
const encryptResponse = require("../../middlewares/encryptResponse");
const router = autoWrapRoutes(express.Router());
const multer = require("multer");
const fs = require("fs");

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dir = "uploads/repairMaintenance";
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    // const modifiedName = file.originalname.replace(/\s+/g, "");
    const modifiedName = file.originalname;
    cb(null, modifiedName);
    console.log(modifiedName, "modifiedName");
  },
});

const upload = multer({ storage: storage });

router.post("/insertTicketDetailsForEmail",adminHelpdeskController.insertTicketDetailsForEmail);

// router.use(VerifyToken)
router.post("/dropdowns",VerifyToken, decryptRequest,encryptResponse, adminHelpdeskController.adminhelpdeskDropdown);
router.post("/ticketDetails",VerifyToken,decryptRequest,encryptResponse, adminHelpdeskController.getTicketDetails);
router.get("/ticketDetails/:encryptedData",VerifyToken,decryptRequest,encryptResponse,adminHelpdeskController.getTicketsDataById);
router.get("/email/:encryptedData",VerifyToken,decryptRequest,encryptResponse,adminHelpdeskController.getEmailById);
router.post("/insertTicketDetails",VerifyToken,decryptRequest,encryptResponse,adminHelpdeskController.insertTicketDetails);
router.put("/updateTicketDetails",VerifyToken,decryptRequest,encryptResponse,adminHelpdeskController.updateTicketDetails);
router.get("/ticketDetailsForMail",VerifyToken,decryptRequest,encryptResponse,adminHelpdeskController.getTicketDetailsForMail);
router.post("/dashboardDetails",VerifyToken,decryptRequest,encryptResponse,adminHelpdeskController.getDashboardDetails);
router.get("/ApprovalDetails",decryptRequest,adminHelpdeskController.repairApproval);
router.post("/sendApprover", VerifyToken, upload.array("attachment"),decryptRequest,encryptResponse,adminHelpdeskController.updateTicketDetails);
module.exports = router;
