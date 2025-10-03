const express = require("express");
const {VendorDetailsLists,getCategoryDropdown,createVendorDetails,getVendorById,updateVendorDetails,deleteVendorDetails}=require('../../controllers/VendorManagement/vendorController');
//const router = express.Router();
const VerifyToken = require("../../middlewares/authMiddleware");
const autoWrapRoutes = require("../../../utils/autoWrapRoutes");
const decryptRequest = require("../../middlewares/decryptRequest");
const encryptResponse = require("../../middlewares/encryptResponse");
const router = autoWrapRoutes(express.Router());

router.post('/categorydropdown', decryptRequest,encryptResponse,VerifyToken,getCategoryDropdown)
router.post('/vendorLists', decryptRequest,encryptResponse,VerifyToken,VendorDetailsLists)
router.post('/createVendor', decryptRequest,encryptResponse,VerifyToken,createVendorDetails);
router.post('/getVendorbyId', decryptRequest,encryptResponse,VerifyToken,getVendorById);
router.post('/updateVendor', decryptRequest,encryptResponse,VerifyToken,updateVendorDetails);
router.post('/deleteVendor', decryptRequest,encryptResponse,VerifyToken,deleteVendorDetails)

module.exports = router;
