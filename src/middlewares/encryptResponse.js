const { encrypt, decrypt } = require("../../utils/encryption");
const encryptResponse = (req, res, next) => {
    const originalSend = res.json;
    res.json = (data) => {
        try {
            const responseData = encrypt(JSON.stringify(data));
            originalSend.call(res, {
                encryptedData: responseData
            });
        } catch (error) {
            originalSend.call(res, {
                success: false,
                error: true,
                message: "Failed to encrypt response data",
            });
        }
    };
 
    next();
}
module.exports = encryptResponse;