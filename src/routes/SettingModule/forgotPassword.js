const {
  requestForGetPassword,
  resetPassword,
} = require("../../controllers/SettingModules/forgotPassword");
const express = require("express");
const autoWrapRoutes = require("../../../utils/autoWrapRoutes");
const router = autoWrapRoutes(express.Router());
const validateRequest = require("../../middlewares/validatorMiddleware");
const {
  forgetPasswordValidator,
  resetPasswordValidator,
} = require("../../validators/forgetPasswordValidator");

router.post(
  "/forgot-password",
  validateRequest(forgetPasswordValidator),

  requestForGetPassword
);

router.post(
  "/reset-password",
  validateRequest(resetPasswordValidator),
  resetPassword
);
module.exports = router;
