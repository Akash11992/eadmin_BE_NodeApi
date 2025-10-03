require("dotenv").config();
const jwt = require("jsonwebtoken");
const { decrypt } = require("../../utils/encryption");

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers["authorization"];
    if (!authHeader) {
      return res.status(403).json({ message: "Token is required" });
    }

    const token = authHeader.split(" ")[1];
    const decryptToken = await decrypt(token);

    if (!decryptToken) {
      return res.status(403).json({ message: "Malformed token" });
    }

    // Using promise-based jwt.verify to handle errors more cleanly
    jwt.verify(decryptToken, process.env.SECRET_KEY, (err, decoded) => {
      if (err) {
        return res.status(401).json({ message: "Invalid token" });
      }
      req.user = decoded;
      next();
    });
  } catch (error) {
    console.error("Authentication Error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = authMiddleware;
