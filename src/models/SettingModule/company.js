const database = require("../BaseModel");
const jwt = require("jsonwebtoken");
const ValidationException = require("../../../exceptions/validationException");

exports.CompanyRegistration = async (req, res, next) => {
  let domain = null;
  let email = req.body.companyEmail;
  const atIndex = email.indexOf("@");
  domain = email.substring(atIndex);
  const userDetails = req.user;
  if (req.body.is_individual === "1") {
    req.body.industryId = 0;
    req.body.employeeCountId = 0;
    req.body.taxTypId = 0;
    req.body.countryId = 0;
    req.body.countryId = 101;
    req.body.stateId = 0;
    req.body.cityId = 0;
  }

  let finalPath = null;

  // Handle image in payload
  if (req.files && req.files.length > 0 && req.files[0]) {
    finalPath = req.files[0].path;
  } else {
    finalPath = "src/uploads/product_logo.svg";
  }

  const rows = await database.query(
    "call sp_create_company (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
    [
      0,
      req.body.companyName,
      req.body.companyEmail,
      req.body.contact || null,
      req.body.portal,
      req.body.industryId,
      req.body.employeeCountId,
      req.body.taxTypId === "null" ? null : req.body.taxTypId,
      req.body.taxInfo === "null" ? null : req.body.taxInfo,
      req.body.countryId,
      req.body.stateId,
      req.body.cityId,
      req.body.postalCode,
      req.body.address,
      userDetails.user_id,
      domain,
      finalPath,
      "c",
      req.body.company_type_id,
    ]
  );
  if (rows[0] && rows[0][0].response === "fail") {
    throw new ValidationException("This company details already exist.");
  } else {
    await database.query("call sp_update_company_id_Inreg_users(?,?,?)", [
      rows[2][0].company_id,
      userDetails.user_id,
      rows[2][0].group_name,
    ]);

    await database.query("call sp_update_logourl_Incompanyregistration(?,?)", [
      rows[2][0].company_id,
      finalPath,
    ]);

    await database.query("call sp_update_role_id_Inreg_users(?,?)", [
      rows[2][0].company_id,
      rows[1][0].role_id,
    ]);

    let companyLogo = null;

    if (rows[2]) {
      if (rows[2].length > 0) {
        let path = rows[2][0].logo_url;

        if (path) {
          path = path.replace(/\\/g, "/");
          companyLogo = `${process.env.PROTOCOL}://${req.get("host")}/${path}`;
        }
      }
    }

    const row = database.query("CALL ambit_get_user_details_by_email(?)", [
      userDetails.email,
    ]);

    const theToken = jwt.sign(
      {
        user_id: row[0].id,
        email: row[0].email,
        roleId: row[0].roleId,
        companyId: row[0].companyId,
      },
      process.env.SECRET_KEY,
      { expiresIn: "10h" }
    );

    return {
      success: true,
      error: false,
      message: "The company details have been successfully inserted.",
      data: {
        company_id: rows[2][0].company_id,
        roleId: rows[1][0].role_id,
        companyLogo: companyLogo,
        company_type: rows[2][0].company_type,
        token: theToken,
      },
    };
  }
};
