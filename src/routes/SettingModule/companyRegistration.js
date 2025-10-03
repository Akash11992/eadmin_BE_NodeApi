const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const autoWrapRoutes = require("../../../utils/autoWrapRoutes");
const VerifyToken = require("../../middlewares/authMiddleware");
const decryptRequest = require("../../middlewares/decryptRequest");
const encryptResponse = require("../../middlewares/encryptResponse");
const router = autoWrapRoutes(express.Router());

// Multer configuration for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "upload"));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, uniqueSuffix + ext);
  },
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 100000000, // 100MB
    files: 1,
  },
  fileFilter: (req, file, cb) => {
    const allowedExtensions = [".csv", ".xlsx"];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedExtensions.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error("Only CSV and XLSX files are allowed"));
    }
  },
});

// Multer configuration for image uploads
const imgStorage = multer.diskStorage({
  destination: async function (req, file, callback) {
    const userDetails = await verifyJwt(req);
    const destinationDir = path.join(
      "./src/uploads/company_logo/",
      userDetails.user_id.toString()
    );

    if (!fs.existsSync(destinationDir)) {
      fs.mkdirSync(destinationDir, { recursive: true });
    }

    callback(null, "./src/uploads/company_logo/" + userDetails.user_id);
  },
  filename: function (req, file, callback) {
    const ext = file.originalname.split(".").pop();
    const companyName = req.body.companyName.replace(/\s+/g, "-").toLowerCase();
    const fileName = `${companyName}-${Date.now()}.${ext}`;

    callback(null, fileName);
  },
});

const imguploads = multer({ storage: imgStorage });

// Import controllers
const {
  CompanyRegistration,
  GetIndustryTypes,
  GetEmployeeCount,
  GetTaxTypes,
  GetCompanyDetailsById,
  GetCompanyType,
  GetCompanyByGroupName,
  GetCompanyDetailsByGroupName,
  DeleteSubCompany,
  EditCompanyRegistration,
  SubCompanyRegistration,
  GetBusiness,
  EditBusiness,
  ActivateBusiness,
  DeactivateBusiness,
  DeleteBusiness,
  AddBusiness,
} = require("../../controllers/SettingModules/CompanyRegistration");
const validateRequest = require("../../middlewares/validatorMiddleware");
const {
  registerCompanyValidator,
  addBusinessValidator,
  deactivateBusinessValidator,
  activateBusinessValidator,
  updateBusinessValidator,
  registerSubCompanyValidator,
  deleteBusinessValidator,
} = require("../../validators/companyValidator");

// Routes
router.get("/getIndutryTypes", VerifyToken,decryptRequest,encryptResponse, GetIndustryTypes);
router.get("/getEmployeeCount", VerifyToken,decryptRequest,encryptResponse, GetEmployeeCount);
router.get("/getCompanyType", VerifyToken,decryptRequest,encryptResponse, GetCompanyType);

router.post("/getTaxTypes", VerifyToken,decryptRequest,encryptResponse, GetTaxTypes);
router.post("/getCompanyById", VerifyToken,decryptRequest,encryptResponse, GetCompanyDetailsById);
router.post(
  "/getCompanyByGroupName",
  VerifyToken,decryptRequest,encryptResponse,
  GetCompanyDetailsByGroupName
);
router.post("/getDropdownByGroupName", VerifyToken,decryptRequest,encryptResponse, GetCompanyByGroupName);

router.post(
  "/register-company",
  validateRequest(registerCompanyValidator),
  imguploads.array("logo"),
  VerifyToken,decryptRequest,encryptResponse,
  CompanyRegistration
);

router.post(
  "/registerSubCompany",
  validateRequest(registerSubCompanyValidator),
  imguploads.array("logo"),
  VerifyToken,decryptRequest,encryptResponse,
  SubCompanyRegistration
);

router.post(
  "/addBusiness",
  validateRequest(addBusinessValidator),
  VerifyToken,decryptRequest,encryptResponse,
  AddBusiness
);

router.post("/getBusiness", VerifyToken,decryptRequest,encryptResponse, GetBusiness);

router.post(
  "/updateBusiness",
  validateRequest(updateBusinessValidator),
  VerifyToken,decryptRequest,encryptResponse,
  EditBusiness
);

router.post(
  "/activateBusiness",
  validateRequest(activateBusinessValidator),
  VerifyToken,decryptRequest,encryptResponse,
  ActivateBusiness
);

router.post(
  "/deactivateBusiness",
  validateRequest(deactivateBusinessValidator),
  VerifyToken,decryptRequest,encryptResponse,
  DeactivateBusiness
);

router.post(
  "/deleteBusiness",
  validateRequest(deleteBusinessValidator),
  VerifyToken,decryptRequest,encryptResponse,
  DeleteBusiness
);

router.post(
  "/edit-company",
  imguploads.array("logo"),
  VerifyToken,decryptRequest,encryptResponse,
  EditCompanyRegistration
);
router.post("/deleteSubCompany", VerifyToken,decryptRequest,encryptResponse, DeleteSubCompany);

module.exports = router;
