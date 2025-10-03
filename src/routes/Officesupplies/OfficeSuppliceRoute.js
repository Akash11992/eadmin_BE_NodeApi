const express = require("express");
const path = require("path");
const multer = require("multer");
const fs = require("fs");

const {
  getOfficeSupplielist,
  addOfficeSupply,
  getOfficeSupplyItemsList,
  deleteOfficeSupplyItem,
  updateOfficeSupply,
  postOfficeSupplicelistRequest,
  getOfficeSupplieRequestGetData,
  insertOrUpdateInventorydata,
  getInventory,
  deleteInventorydata,
  deleteOfficeSupplyReq,
  ApprovalStatus,
  getReports,
  ApprovalStatus1,
  addItems,
  bulkInsertInventory,
  checkStock
} = require("../../controllers/OfficeSupplies/OfficeSupplies");

const autoWrapRoutes = require("../../../utils/autoWrapRoutes");
const decryptRequest = require("../../middlewares/decryptRequest");
const encryptResponse = require("../../middlewares/encryptResponse");
const router = autoWrapRoutes(express.Router());
const VerifyToken = require("../../middlewares/authMiddleware");

const DIR = path.join(__dirname, "../../uploads/OfficeSupplies");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (!fs.existsSync(DIR)) {
      fs.mkdirSync(DIR, { recursive: true });
    }
    cb(null, DIR);
  },
  filename: (req, file, cb) => {
    cb(null, file.originalname);
  },
});

const upload = multer({ storage: storage });

router.post(
  "/officesuppliceDropdown",
  VerifyToken,
  decryptRequest,
  encryptResponse,
  getOfficeSupplielist
);
router.post(
  "/addOfficeSupplyItem",
  VerifyToken,
  decryptRequest,
  encryptResponse,
  addOfficeSupply
);
router.post(
  "/getOfficeSupplyItemsList",
  VerifyToken,
  decryptRequest,
  encryptResponse,
  getOfficeSupplyItemsList
);
router.post(
  "/deleteOfficeSupplyItem",
  VerifyToken,
  decryptRequest,
  encryptResponse,
  deleteOfficeSupplyItem
);
router.post(
  "/updateOfficeSupply",
  VerifyToken,
  decryptRequest,
  encryptResponse,
  updateOfficeSupply
);
router.post(
  "/officesupliceRequest",
  VerifyToken,
  upload.array("files"),
  decryptRequest,
  encryptResponse,
  postOfficeSupplicelistRequest
);
router.post(
  "/officesupliceRequestgetdata",
  VerifyToken,
  decryptRequest,
  encryptResponse,
  getOfficeSupplieRequestGetData
);
router.post(
  "/addinventory",
  VerifyToken,
  decryptRequest,
  encryptResponse,
  insertOrUpdateInventorydata
);
router.get(
  "/getinventory",
  VerifyToken,
  decryptRequest,
  encryptResponse,
  getInventory
);
router.post(
  "/deleteInventoryRecords",
  VerifyToken,
  decryptRequest,
  encryptResponse,
  deleteInventorydata
);
router.post(
  "/deleteOfficeReq",
  VerifyToken,
  decryptRequest,
  encryptResponse,
  deleteOfficeSupplyReq
);
router.get("/approvalStatus", ApprovalStatus);
router.post(
  "/getReport",
  VerifyToken,
  decryptRequest,
  encryptResponse,
  getReports
);
router.get("/approvalStatus1", ApprovalStatus1);
router.post("/addItem", VerifyToken, decryptRequest, encryptResponse, addItems);
router.post(
  "/bulkInventory",
  VerifyToken,
  upload.array("files"),
  decryptRequest,
  encryptResponse,
  bulkInsertInventory
);
router.post("/check-stock",VerifyToken, decryptRequest, encryptResponse,checkStock)
module.exports = router;
