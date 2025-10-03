const { body } = require("express-validator");

const registerCompanyValidator = [
  body("companyName", "Company name required.").notEmpty().escape().trim(),
  body("companyEmail", "Email required.").notEmpty().escape().trim().isEmail(),
  body("portal", "Portal required.").notEmpty().escape().trim(),
  body("industryId", "Please select industry.").notEmpty().escape().trim(),
  body("employeeCountId", "Employee count required.")
    .notEmpty()
    .escape()
    .trim(),
  body("countryId", "Country required.").notEmpty().escape().trim(),
  body("stateId", "State required.").notEmpty().escape().trim(),
  body("cityId", "City required.").notEmpty().escape().trim(),
  body("postalCode", "Zip code required.").notEmpty().escape().trim(),
  body("address", "Address required.").notEmpty().escape().trim(),
];
const registerSubCompanyValidator = [
  body("companyName", "Company name required.").notEmpty().escape().trim(),
  body("companyEmail", "Email required.").notEmpty().escape().trim().isEmail(),
  body("portal", "Portal required.").notEmpty().escape().trim(),
  body("industryId", "Please select industry.").notEmpty().escape().trim(),
  body("employeeCountId", "Employee count required.")
    .notEmpty()
    .escape()
    .trim(),
  body("countryId", "Country required.").notEmpty().escape().trim(),
  body("stateId", "State required.").notEmpty().escape().trim(),
  body("cityId", "City required.").notEmpty().escape().trim(),
  body("postalCode", "Postal code required.").notEmpty().escape().trim(),
  body("address", "Address required.").notEmpty().escape().trim(),
  body("business", "Please select business.").notEmpty().escape().trim(),
];
const addBusinessValidator = [
  body("businessName", "Business name is required.").notEmpty().escape().trim(),
];
const updateBusinessValidator = [
  body("businessId", "Business ID is required.").notEmpty().isInt(),
  body("businessName", "Business name is required.").notEmpty().escape().trim(),
];
const activateBusinessValidator = [
  body("businessId", "Business ID is required.").notEmpty().isInt(),
];
const deactivateBusinessValidator = [
  body("businessId", "Business ID is required.").notEmpty().isInt(),
];
const deleteBusinessValidator = [
  body("businessId", "Business ID is required.").notEmpty().isInt(),
];
module.exports = {
  registerCompanyValidator,
  registerSubCompanyValidator,
  addBusinessValidator,
  updateBusinessValidator,
  activateBusinessValidator,
  deactivateBusinessValidator,
  deleteBusinessValidator
};
