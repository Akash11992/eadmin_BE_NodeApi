const express = require("express");
const {
  getCountriesList,
  getStatesList,
  getCitiesList,
  getPagesDropdownsDetails,
  getAllDesignationslist,
  getDestinationList,
  getEmployeeNameList,
  getEmployeeIdList,
  getDepartmentDataList,
  getPincodeList,
  addPincode,
  getCompanyDetailsList,
  getVendorCompanyDetails,
  getEmployeeListCreatedBy,
  getUserDetailWithRmIds,
  updatePincode,
  deletePincodeController,
} = require("../../controllers/CommonDropdown/commonController");
const autoWrapRoutes = require("../../../utils/autoWrapRoutes");
const decryptRequest = require("../../middlewares/decryptRequest");
const encryptResponse = require("../../middlewares/encryptResponse");

const router = autoWrapRoutes(express.Router());
const VerifyToken = require("../../middlewares/authMiddleware");

router.get("/countriesDropdown", VerifyToken,decryptRequest,encryptResponse,getCountriesList);
router.get("/statesDropdown/:encryptedData", VerifyToken,decryptRequest,encryptResponse, getStatesList);
router.post("/citiesDropdown", VerifyToken, decryptRequest, encryptResponse, getCitiesList);
router.post("/dropdowns", VerifyToken,decryptRequest,encryptResponse, getPagesDropdownsDetails);
router.get("/designations",decryptRequest,encryptResponse, getAllDesignationslist);
router.get("/destination/:encryptedData", VerifyToken,decryptRequest,encryptResponse, getDestinationList);
router.get("/userId/:encryptedData", VerifyToken,decryptRequest,encryptResponse, getEmployeeNameList);
router.get("/userName/:encryptedData", VerifyToken,decryptRequest,encryptResponse, getEmployeeIdList);
router.post("/departments", VerifyToken,decryptRequest,encryptResponse, getDepartmentDataList);
router.get("/get-pincodes", VerifyToken,decryptRequest,encryptResponse, getPincodeList);
router.post("/add-pincode", VerifyToken,decryptRequest,encryptResponse, addPincode);
router.put("/update-pincode", VerifyToken,decryptRequest,encryptResponse, updatePincode);
router.post("/delete-pincode", VerifyToken,decryptRequest,encryptResponse, deletePincodeController);
router.get("/company-details", VerifyToken,decryptRequest,encryptResponse, getCompanyDetailsList);
router.post("/vendor-details", VerifyToken,decryptRequest,encryptResponse, getVendorCompanyDetails);
router.get("/getEmpDropdown", VerifyToken,decryptRequest,encryptResponse, getEmployeeListCreatedBy);
router.post("/getRmDetails", VerifyToken,decryptRequest,encryptResponse, getUserDetailWithRmIds);

module.exports = router;
