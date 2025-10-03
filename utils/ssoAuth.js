const passport = require("passport");
const SamlStrategy = require("passport-saml").Strategy;
const fs = require("fs");
require("dotenv").config();
passport.use(
  new SamlStrategy(
    {
      entryPoint: process.env.SAML_ENTRY_POINT, 
      issuer: process.env.SAML_ISSUER, // SP Entity ID
      callbackUrl: process.env.SAML_CALLBACK_URL, // ACS URL
      cert: fs.readFileSync("sso-cert.pem", "utf-8"), // Signing Certificate
    },
    (profile, done) => {
      return done(null, profile);
    }
  )
);

passport.serializeUser((user, done) => {
  done(null, user);
});

// Deserialize user (retrieve session)
passport.deserializeUser((user, done) => {
  done(null, user);
});

module.exports = passport;
