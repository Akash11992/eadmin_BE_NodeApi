const { body } = require("express-validator");

const forgetPasswordValidator = [
  body("email", "Invalid email address").notEmpty().escape().trim().isEmail(),
];

const resetPasswordValidator = [
  body("code", "Invalid code").notEmpty().escape().trim(),
  body("newPassword", "Provide required fields").notEmpty().escape().trim(),
];
module.exports = { forgetPasswordValidator, resetPasswordValidator };
