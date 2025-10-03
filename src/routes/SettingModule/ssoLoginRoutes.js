const express = require("express");
const passport = require("../../../utils/ssoAuth");
const {
    loginWithSSO,
    getUserProfile,
    logout,
    ssoError,
} = require("../../controllers/SettingModules/ssoLoginController");

const router = express.Router();
const ssoLogin= passport.authenticate("saml", { failureRedirect: "/error" });

router.get("/sso", ssoLogin);
router.post("/login/callback", ssoLogin, loginWithSSO);
router.get("/profile", getUserProfile);
router.get("/logout", logout);
router.get("/error", ssoError);

module.exports = router;
