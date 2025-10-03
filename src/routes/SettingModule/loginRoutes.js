const express = require('express');
const { login, getUserDetails,logout } = require('../../controllers/SettingModules/loginController');
const loginValidator = require('../../validators/loginValidator');
const validateRequest = require('../../middlewares/validatorMiddleware');
const decryptRequest = require("../../middlewares/decryptRequest");
const encryptResponse = require("../../middlewares/encryptResponse");
const autoWrapRoutes = require("../../../utils/autoWrapRoutes");
const router = autoWrapRoutes(express.Router());

router.post(
    "/login",decryptRequest,
    validateRequest(loginValidator),
    login
  );
  
router.get("/getUserDetails",getUserDetails);
router.get("/logout",logout);

module.exports = router;
