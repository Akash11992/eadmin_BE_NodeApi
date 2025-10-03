const express = require('express');
const autoWrapRoutes = require("../../../utils/autoWrapRoutes");
const decryptRequest = require("../../middlewares/decryptRequest");
const encryptResponse = require("../../middlewares/encryptResponse");
const router = autoWrapRoutes(express.Router());
const VerifyToken = require("../../middlewares/authMiddleware");
const { deleteInwardCourier, updateInwardCourier, getCompanyName, insertInwardCourier, getInwardCourierList, getDepartmentList, getLocationList, updateInwardCourierService } = require('../../controllers/CourierService/inwardCourierController');
const { getShipperDropdownList, getVendorDropdownList, getDepartmentDropdownList, getDestinationList, getReceiverDropdownList, getReasonDropdownList } = require('../../controllers/CourierService/inwardOutwardCommonController');
const { deleteOutwardCourier, getOutwardCourierList, fetchMissingAWBRecords, deleteAccCode, updateAccCodeNumber, insertAccCode, insertOutwardCourier, getAccountNoDropdown, getCompanyNames, updateOutwardCourierController, insertInsertRequestOutwardCourier } = require('../../controllers/CourierService/outwardCourierController');
const { insert_domestic_courier, insert_international_courier, getall_international_details, get_id_international_details, delete_id_international_details } = require('../../controllers/CourierService/reverse_pickup_controller');

// inward courier routes
router.post('/insertinwardcourier', VerifyToken,decryptRequest,encryptResponse, insertInwardCourier);
router.put('/courierService/deletecourier/:encryptedData', VerifyToken,decryptRequest,encryptResponse, deleteInwardCourier);
router.get('/courierService/updatestatusinwardcourier/:encryptedData', VerifyToken,decryptRequest,encryptResponse, updateInwardCourier);
router.get('/courierService/getcouriercompanyname', VerifyToken,decryptRequest,encryptResponse, getCompanyName);
router.post('/inwardCourierList', VerifyToken,decryptRequest,encryptResponse, getInwardCourierList);
router.get('/departmentList', VerifyToken,decryptRequest,encryptResponse, getDepartmentList);
router.get('/locationList', VerifyToken,decryptRequest,encryptResponse, getLocationList);
router.put('/updateinwardcourier', VerifyToken,decryptRequest,encryptResponse, updateInwardCourierService);

// outward courier routes
router.get('/shipperdropdown', VerifyToken,decryptRequest,encryptResponse, getShipperDropdownList);
router.get('/vendordropdown', VerifyToken,decryptRequest,encryptResponse, getVendorDropdownList)
router.get('/departments', VerifyToken,decryptRequest,encryptResponse, getDepartmentDropdownList)
router.get('/destination/:encryptedData', VerifyToken,decryptRequest,encryptResponse, getDestinationList);
router.get('/receiverdropdown', VerifyToken,decryptRequest,encryptResponse, getReceiverDropdownList);
router.get('/reasondropdown', VerifyToken,decryptRequest,encryptResponse, getReasonDropdownList);
router.put('/courierService/deleteoutcourier/:encryptedData', VerifyToken,decryptRequest,encryptResponse, deleteOutwardCourier);
router.post('/outwardCourierList', VerifyToken,decryptRequest,encryptResponse, getOutwardCourierList);
router.get('/missingAwbRecords', VerifyToken,decryptRequest,encryptResponse, fetchMissingAWBRecords);
router.post('/insertoutwardcourier', VerifyToken,decryptRequest,encryptResponse, insertOutwardCourier);
router.post('/insertacccode', VerifyToken,decryptRequest,encryptResponse, insertAccCode);
router.put('/updateAccountCode', VerifyToken,decryptRequest,encryptResponse, updateAccCodeNumber);
router.post('/deleteAccountCode', VerifyToken,decryptRequest,encryptResponse, deleteAccCode);
router.get("/accountNoDropdown", VerifyToken,decryptRequest,encryptResponse, getAccountNoDropdown);
router.get("/companyName/:accountNo", VerifyToken,decryptRequest,encryptResponse, getCompanyNames);
router.put('/updateOutwardCourier', VerifyToken,decryptRequest,encryptResponse, updateOutwardCourierController);
router.post('/insertInsertRequestOutwardCourier',VerifyToken,decryptRequest,encryptResponse, insertInsertRequestOutwardCourier);
// reverse pickup routes
router.post("/v1/insert_domestic_details", VerifyToken,decryptRequest,encryptResponse, insert_domestic_courier);
router.post("/v1/insert_international_details", VerifyToken,decryptRequest,encryptResponse, insert_international_courier);
router.post("/v1/get_all_userwise_details", VerifyToken,decryptRequest,encryptResponse, getall_international_details);
router.post("/v1/get_id_international_details", VerifyToken,decryptRequest,encryptResponse, get_id_international_details);
router.post("/v1/delete_international_details", VerifyToken,decryptRequest,encryptResponse, delete_id_international_details);
module.exports = router;