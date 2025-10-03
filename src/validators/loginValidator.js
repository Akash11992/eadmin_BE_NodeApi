const { body } = require('express-validator');

const loginValidator = [
    body("Email", "Invalid Email address").notEmpty().escape().trim().isEmail(),
    body("Pas", "The Password must be of minimum 4 characters length")
        .notEmpty().withMessage("Password is required")
        .trim()
        .isLength({ min: 4 }),
];

module.exports = loginValidator;
