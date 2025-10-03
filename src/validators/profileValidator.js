const { body } = require("express-validator");

const profileValidator = [
  body("name", "Name is required").notEmpty().escape().trim(),
];

module.exports = profileValidator;
