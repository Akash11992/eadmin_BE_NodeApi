const bcrypt = require("bcryptjs");
const { v4: uuidv4 } = require("uuid");
require("dotenv").config();
const axios = require("axios");
const database = require("../BaseModel");
const ValidationException = require("../../../exceptions/validationException");

const register = async (req, res, next) => {
  let apiurl = `${process.env.PROTOCOL}://${req.get("host")}/api/`;
  const email = req.body.Email;

  const domainRecord = await database.query("CALL sp_get_filtered_emails(?)", [
    email,
  ]);
  if (domainRecord[0]?.length > 0) {
    throw new ValidationException("Please Contact Admin !");
  }

  const rowFindUser = await database.query(
    "CALL sp_check_email_registered(?)",
    [email]
  );

  if (rowFindUser[0]?.length > 0) {
    throw new ValidationException("Email is already registered !");
  }

  const hashPass = await bcrypt.hashSync(req.body.Password, 12);
  if (req.body.is_individual === "") {
    req.body.is_individual = null;
  }

  const rows = await database.query("call sp_registerUser(?,?,?,?,?,?,?)", [
    req.body.Name,
    req.body.Email,
    hashPass,
    req.body.designationId || null,
    req.body.phone || null,
    req.body.is_individual,
    "c",
  ]);

  if (req.body.is_individual == true) {
    let company_domain = null;
    let company_email = req.body.Email;
    const atIndex = company_email.indexOf("@");
    company_domain = company_email.substring(atIndex);
    let finalPath = "src/uploads/product_logo.svg";

    const Companyrows = await database.query(
      "call sp_createcompany (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
      [
        req.body.is_individual,
        "--",
        req.body.Email,
        req.body.phone || null,
        "--",
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        "--",
        rows[0][0].insertedId,
        null,
        finalPath,
        "c",
        null,
        false,
        null,
      ]
    );

    if (Companyrows[0] && Companyrows[0][0].response === "success") {
      await database.query("call sp_update_company_id_Inreg_users(?,?,?)", [
        Companyrows[2][0].company_id,
        rows[0][0].insertedId,
        Companyrows[2][0].group_name,
      ]);

      await database.query(
        "call sp_update_logourl_Incompanyregistration(?,?)",
        [Companyrows[2][0].company_id, finalPath]
      );

      await database.query("call sp_update_role_id_Inreg_users(?,?)", [
        Companyrows[2][0].company_id,
        Companyrows[1][0].role_id,
      ]);
    }
  }
  await sendMailVerificationMail(
    req.body.Email,
    "Email Verification From Ambit Admin!",
    rows[0][0].insertedId,
    req.body.Name,
    apiurl
  );

  return {
    message: "User has been Created",
    Data: rows[0],
    success: true,
    error: false,
  };
};

const verifyMail = async (req, res, next) => {
  let { userId, uniqueString } = req.params;

  const rowFindUser = await database.query("CALL sp_get_user_verification(?)", [
    userId,
  ]);

  if (rowFindUser[0]?.length > 0) {
    const { user_verification_uniqueString } = rowFindUser[0][0];
    if (uniqueString !== user_verification_uniqueString) {
      return res.status(401).send({ message: "Unauthorized access" });
    }

    await database.query("CALL sp_delete_user_verification(?)", [userId]);

    await database.query("CALL sp_update_email_verification_status(?)", [
      userId,
    ]);

    return `Account Verified Successfully!`;
  } else {
    throw new ValidationException(`Link Not Valid!`);
  }
};

const verifyMailByAdmin = async (req, res, next) => {
  let { userId, uniqueString } = req.params;

  const rowFindUser = await database.query(
    "CALL sp_get_admin_verification_by_userId(?)",
    [userId]
  );

  const { admin_verification_uniqueString } = rowFindUser[0];

  if (uniqueString != admin_verification_uniqueString) {
    return res.status(401).send({ message: "Unauthorized access" });
  }

  if (rowFindUser?.length > 0) {
    await database.query("CALL sp_delete_admin_verification_by_userId(?)", [
      userId,
    ]);

    await database.query("CALL sp_update_admin_approval(?)", [userId]);
    return `<p>Account Verified Successfully!</p>`;
  } else {
    throw new ValidationException("Link Not Valid!");
  }
};

const sendMailVerificationMail = async (
  to,
  description,
  userId,
  name,
  apiurl
) => {
  const currentUrl = apiurl;
  const uniqueString = uuidv4() + userId;

  await database.query("CALL sp_insert_user_verification(?,?,?)", [
    userId,
    uniqueString,
    Date.now() + 21600000,
  ]);

  await axios.post(process.env.USER_VERIFICATION_EMAIL, {
    subject: "Email Verification From ambit admin!",
    to: to,
    user_name: name,
    currentUrl: currentUrl,
    userId: userId,
    uniqueString: uniqueString,
  });
};

module.exports = {
  register,
  verifyMail,
  verifyMailByAdmin,
};
