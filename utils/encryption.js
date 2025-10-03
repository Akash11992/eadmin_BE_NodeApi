const crypto = require('crypto');
require("dotenv").config();

const algorithm = 'aes-256-cbc'; //Using AES encryption
// const ENCRYPTION_KEY = crypto.randomBytes(32); // 32 bytes key for AES-256
const ENCRYPTION_KEY = Buffer.from(process.env.ENCRYPTION_KEY, 'hex');

const IV_LENGTH = 16; 
// Encrypt JSON data
function encrypt(jsonObject) {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(algorithm,ENCRYPTION_KEY, iv);
  let encrypted = cipher.update(JSON.stringify(jsonObject), 'utf8', 'hex');
  encrypted += cipher.final('hex');

  return iv.toString('hex') + ':' + encrypted; 
}

// Decrypt encrypted string
function decrypt(encryptedData) {
  const textParts = encryptedData.split(':');
  const iv = Buffer.from(textParts.shift(), 'hex');
  const encryptedText = Buffer.from(textParts.join(':'), 'hex');
  
  const decipher = crypto.createDecipheriv(algorithm, ENCRYPTION_KEY, iv);
  let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
  decrypted += decipher.final('utf8');

  return JSON.parse(decrypted);
}

module.exports = {
  encrypt,
  decrypt
};
