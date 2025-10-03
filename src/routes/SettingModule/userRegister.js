const express = require("express");
const {
  register,
  verifyMail,
} = require("../../models/SettingModule/userRegister");
const autoWrapRoutes = require("../../../utils/autoWrapRoutes");
const router = autoWrapRoutes(express.Router());
const validateRequest = require("../../middlewares/validatorMiddleware");
const { registeruserValidator } = require("../../validators/user");

router.post("/registerUser", validateRequest(registeruserValidator), register);

router.get(
  "/user/verify/:userId/:uniqueString",
  (req, res, next) => {
    next();
  },
  verifyMail
);

module.exports = router;
