const forgotPasswordModel = require("../../models/SettingModule/forgotPassword");
require("dotenv").config();
const axios = require("axios");
const NotFoundException = require("../../../exceptions/notFoundException");
const generateRandomString = require("../../../utils/generateRandomCode");

const requestForGetPassword = async (req, res, next) => {
  const email = req.body.email;
  const randomCode = generateRandomString();
  const result = await forgotPasswordModel.sendOtp(email, randomCode);
  console.log(result[0]);
  await sendMailVerificationMail(
    email,
    "Email Reset Code",
    "Your Email Reset Code is :" + randomCode,
    result[0].full_name,
    randomCode
  );
  return {
    message: "Password reset code has been sent to your email.",
  };
};

const sendMailVerificationMail = async (to, subject, name, code) => {
  await axios.post(process.env.SEND_OTP_URL, {
    subject: subject,
    to: to,
    user_name: name,
    code: code,
  });
};

const resetPassword = async (req, res, next) => {
  const payload = req.body;
  const result = await forgotPasswordModel.resetPassword(payload);
  if (result[0].status === 0) {
    throw new NotFoundException(result[0].result);
  } else {
    return {
      data: result,
      message: "Password Reset Successfully!",
    };
  }
};

module.exports = {
  requestForGetPassword,
  resetPassword,
};