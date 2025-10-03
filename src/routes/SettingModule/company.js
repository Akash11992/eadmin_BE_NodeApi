const express = require('express');
const companyController = require('../../controllers/SettingModules/company');
const decryptRequest = require("../../middlewares/decryptRequest");
const encryptResponse = require("../../middlewares/encryptResponse");
const VerifyToken = require("../../middlewares/authMiddleware");
const autoWrapRoutes = require("../../../utils/autoWrapRoutes");
const router = autoWrapRoutes(express.Router());

router.post('/create',VerifyToken,decryptRequest,encryptResponse, companyController.create);

module.exports = router
