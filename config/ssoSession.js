const session = require("express-session");
const passport = require("../utils/ssoAuth"); // Adjust the path if necessary
const ssoSession = (app) => {
    app.use(
        session({
            secret: "your_secret_key",
            resave: false,
            saveUninitialized: true,
        })
    );
    app.use(passport.initialize());
    app.use(passport.session());
}

module.exports = ssoSession;