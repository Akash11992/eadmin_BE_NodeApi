const express = require("express");
const VerifyToken = require("../../middlewares/authMiddleware");
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const courierController = require('../../controllers/CourierService/Courier_report_details_controller');
const NotFoundException = require("../../../exceptions/notFoundException");
const DatabaseException = require("../../../exceptions/databaseException");
const decryptRequest = require("../../middlewares/decryptRequest");
const encryptResponse = require("../../middlewares/encryptResponse");
const autoWrapRoutes = require("../../../utils/autoWrapRoutes");
const router = autoWrapRoutes(express.Router());
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const folderPath = path.join(__dirname, '../../uploads/travel_ola_details');
    if (!fs.existsSync(folderPath)) {
      fs.mkdirSync(folderPath, { recursive: true }); // Create folder if it doesn't exist
    }
    cb(null, folderPath);
  },
  filename: function (req, file, cb) {
    cb(null, file.originalname);
  }
});

const upload = multer({ storage: storage });

const DIR1 = path.join(__dirname, "../../uploads/courier_reports_details");
const storage1 = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, DIR1);
  },
  filename: (req, file, cb) => {
    cb(null, file.originalname);
  },
});

const upload1 = multer({ storage: storage1 });



router.get('/download/:fileName', (req, res) => {
  const fileName = req.params.fileName;
  const filePath = path.join(__dirname, '../../uploads/courier_reports_details', fileName);
  if (!fs.existsSync(filePath)) {
    throw new NotFoundException('File not found:');
  }
  res.download(filePath, (err) => {
    if (err) {
      throw new DatabaseException('Error downloading file:');
    }
  });
});

const uploaddata = multer({ storage: storage1 });



router.get('/download/:fileName', (req, res) => {
  const fileName = req.params.fileName;
  const filePath = path.join(__dirname, '../../uploads/courier_reports_details', fileName);

  // Check if the file exists
  if (!fs.existsSync(filePath)) {
    throw new NotFoundException('File not found:');
  }
  res.download(filePath, (err) => {
    if (err) {
      throw new DatabaseException('Error downloading file:');
    }
  });
});

router.post("/CourierReportupload", VerifyToken, uploaddata.array("files"),decryptRequest,encryptResponse, courierController.CourierReportDetails);
router.post("/getCourierGenerateReport", VerifyToken,decryptRequest,encryptResponse, courierController.getCourierReportFileSummaryDetails);
router.post("/OutwardCourierReportupload", VerifyToken, uploaddata.array("files"),decryptRequest,encryptResponse, courierController.CourierReportUploadDetails);
router.post("/inwardwardCourierReportupload", VerifyToken, uploaddata.array("files"),decryptRequest,encryptResponse, courierController.InwardCourierReportUploadDetails);


module.exports = router;