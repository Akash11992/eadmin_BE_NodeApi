const database = require("../BaseModel");
const bcrypt = require("bcryptjs");
const sendOtp = async (email, randomCode) => {
  return database.queryOne("CALL ambit_forgot_password_send_otp(?,?)", [
    email,
    randomCode,
  ]);
};

const resetPassword = async (payload) => {
  const { newPassword, code } = payload;
  const hashPass = await bcrypt.hashSync(newPassword, 12);
  return database.queryOne("CALL ambit_reset_password(?,?)", [code, hashPass]);
};

module.exports = { sendOtp, resetPassword };
