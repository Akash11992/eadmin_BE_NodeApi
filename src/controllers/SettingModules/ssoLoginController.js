const jwt = require("jsonwebtoken");
const { encrypt } = require("../../../utils/encryption");
const login = require("../../models/SettingModule/loginModel");
require("dotenv").config();

const loginWithSSO = async (req, res) => {
  req.session.user = req.user;
  const payload = req.user.nameID;
  const result = await login(payload);
  const userObj = result;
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
      created_by: userObj[0].created_by,
    },
    process.env.SECRET_KEY,
    { expiresIn: "10h" }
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
    created_by: userObj[0].created_by,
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
  res.redirect(`${process.env.FRONTEND_URL}/?token=${encryptToken}`);
};

const getUserProfile = (req, res) => {
  if (req.session.user) {
    res.json({ user: req.session.user });
  } else {
    res.status(401).json({ message: "Not authenticated" });
  }
};

// Logout route
const logout = (req, res) => {
  req.logout(() => {
    req.session.destroy(() => {
      res.redirect("/");
    });
  });
};

// Error route
const ssoError = (req, res) => {
  res.json({ message: "SSO Login Failed" });
};

module.exports = {
  loginWithSSO,
  getUserProfile,
  logout,
  ssoError,
};
