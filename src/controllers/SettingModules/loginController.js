const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const { encrypt } = require("../../../utils/encryption");
const login = require("../../models/SettingModule/loginModel");
const ValidationException = require("../../../exceptions/validationException");
const UnauthorizedException = require("../../../exceptions/unAuthorizedException");

exports.login = async (req, res, next) => {

  const payload = req.body;
  const result = await login(payload)
  if (result.length === 0) {
    throw new UnauthorizedException("User does not exist!");
  }

  const userObj = result;
  if (userObj.length > 0) {
    if (!userObj[0].is_email_verified) {
      throw new UnauthorizedException("Please verify your account via email!");
    }
    if (!userObj[0].is_admin_approval && userObj[0].companyId === null) {
      throw new UnauthorizedException("Admin approval is pending for your account!");
    }
  }

  const passMatch = await bcrypt.compare(req.body.Pas, userObj[0].pas);

  if (!passMatch) {
    throw new ValidationException("Incorrect password!");
  }

  const theToken = jwt.sign(
    {
      user_id: userObj[0].id,
      name: userObj[0].name,
      email: userObj[0].email,
      roleId: userObj[0].roleId,
      role_name: userObj[0].role_name,
      companyId: userObj[0].companyId,
      is_group_company: userObj[0].is_group_company === 1 ? true : false,
      group_name: userObj[0].group_name,
      created_by: userObj[0].created_by
    },
    process.env.SECRET_KEY,
    { expiresIn: "1h" }
  );

  let logoPath = userObj[0].logo_url;
  if (logoPath) {
    logoPath = `${process.env.PROTOCOL}://${req.get("host")}/${logoPath}`;
  }

  const beforeEncryption = {
    userId: userObj[0].id,
    userEmail: userObj[0].email,
    user: userObj[0].user,
    username: userObj[0].username,
    name: userObj[0].name,
    roleId: userObj[0].roleId,
    role_name: userObj[0].role_name,
    designation: userObj[0].designation,
    companyId: userObj[0].companyId,
    is_individual: userObj[0].is_individual,
    logoUrl: logoPath,
    is_group_company: userObj[0].is_group_company === 1 ? true : false,
    group_name: userObj[0].group_name,
    created_by: userObj[0].created_by
  };
  const encryptData = encrypt(beforeEncryption);
  const encryptToken = encrypt(theToken);

  res.cookie("user_details", encryptData, {
    maxAge: 3600000,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  });
  res.cookie("token", encryptToken, {
    maxAge: 3600000,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  });
  // console.log(userObj[0], "jhdshg");
  return {
    statusCode: 200,
    success: true,
    message: "User Login Successfully",
  };
};

exports.getUserDetails = async (req, res, next) => {
  const userSession = req.cookies["user_details"];
  const token = req.cookies["token"];
  if (userSession) {
    res
      .status(200)
      .json({
        message: "User authenticated",
        session: userSession,
        token: token,
      });
  } else {
    throw new UnauthorizedException("No valid session found");
  }
};

exports.logout = async (req, res, next) => {
  res
    .clearCookie("user_details")
    .clearCookie("token")
    .status(200)
    .json({ message: "Logout Successfully", code: 200 });
};
