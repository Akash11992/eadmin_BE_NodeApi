const { decrypt } = require("../../utils/encryption");

const decryptRequest = async (req, res, next) => {
  try {
    // Decrypt request body if it contains encryptedData
    if (req.body && req.body.encryptedData) {
      req.body = await decrypt(req.body.encryptedData);
    }

    // Decrypt request params if they contain encryptedData
    if (req.params && req.params.encryptedData) {
      req.params = await decrypt(req.params.encryptedData);
    }
    if (req.query && req.query.encryptedData) {
      req.query = await decrypt(req.query.encryptedData);
    }
    next();
  } catch (error) {
    return res.status(400).json({
      success: false,
      error: true,
      message: "Invalid encrypted request data",
    });
  }
};

module.exports = decryptRequest;
