const { body } = require("express-validator");

const createRoleValidator = [
  body("roleName", "Role name required.").notEmpty().escape().trim(),
];
const updateRoleValidator = [
  body("roleIds", "Role id required.").notEmpty().escape().trim(),
  body("roleName", "Role name required.").notEmpty().escape().trim(),
];
const deleteRoleValidator = [
  body("roleId", "Role id required.").notEmpty().escape().trim(),
];

const createUserValidator = [
  body("Name", "Name required.").notEmpty().escape().trim(),

  body("Email", "Email required.").notEmpty().escape().trim().isEmail(),

  body("Username", "Username required.").notEmpty().escape().trim(),

  body("Password", "Password required.").notEmpty().escape().trim(),

  body("designationId", "Designation required.").notEmpty().escape(),

  body("roleId", "Role required.").notEmpty().escape().trim(),
];
const updateUserValidator = [
  body("userId", "User id required").notEmpty().escape().trim(),
  body("Name", "Name required.").notEmpty().escape().trim(),

  body("Email", "Email required.").notEmpty().escape().trim().isEmail(),

  body("Username", "Username required.").notEmpty().escape().trim(),

  body("designationId", "Designation required.").notEmpty().escape(),

  body("roleId", "Role required.").notEmpty().escape().trim(),
];
const deleteUserValidator = [
  body("userId", "User id required").notEmpty().escape(),
];
const getUserValidator = [
  body("userId", "User id required").notEmpty().escape(),
];
const registeruserValidator = [
  body("Name", "The name must be of minimum 3 characters length")
    .notEmpty()
    .escape()
    .trim()
    .isLength({ min: 3 }),

  body("Email", "Invalid email address").notEmpty().escape().trim().isEmail(),

  body("Password", "The Password must be of minimum 4 characters length")
    .notEmpty()
    .trim()
    .isLength({ min: 4 }),
];
module.exports = {
  createRoleValidator,
  updateRoleValidator,
  deleteRoleValidator,
  createUserValidator,
  updateUserValidator,
  deleteUserValidator,
  getUserValidator,
  registeruserValidator,
  registeruserValidator,
};
