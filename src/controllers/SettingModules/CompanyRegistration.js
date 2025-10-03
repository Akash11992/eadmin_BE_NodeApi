const { mysqlPool } = require("../../../config/db");
const jwt = require("jsonwebtoken");
const fs = require("fs");
const { CompanyRegistration } = require("../../models/SettingModule/company");
const {
  updateLogoUrl,
  updateRoleId,
  getUserAndCompanyDetails,
  createSubCompany,
  addBusinesMapping,
  getUrlByCompany,
  updateSubCompany,
  deleteSubCompany,
  getCompanyByGroup,
  GetIndustryType,
  GetEmployeeCounts,
  GetCompanyTypes,
  GetTaxTypes,
  addBusiness,
  getBusiness,
  deleteBusiness,
  updateBusiness,
} = require("../../models/SettingModule/companyRegistration");
const ValidationException = require("../../../exceptions/validationException");
const NotFoundException = require("../../../exceptions/notFoundException");

exports.CompanyRegistration = async (req, res, next) => {
  const userDetails = req.user;
  let domain = null;

  let email = req.body.companyEmail;
  const atIndex = email.indexOf("@");
  domain = email.substring(atIndex);

  let finalPath = null;
  if (req.files && req.files.length > 0 && req.files[0]) {
    finalPath = req.files[0].path;
  } else {
    finalPath = "src/uploads/product_logo.svg";
  }
  const payload = req.body;
  const rows = await CompanyRegistration(
    payload,
    userDetails,
    domain,
    finalPath
  );

  if (rows[0]?.[0]?.response === "fail") {
    throw new ValidationException("This company details already exist.");
  } else {
    const payload2 = rows[2][0];
    const payload3 = rows[1][0];

    await updateCompanyId(payload2, userDetails);
    await updateLogoUrl(payload2, finalPath);
    await updateRoleId(payload2, payload3);

    const row = await getUserAndCompanyDetails(userDetails);

    const theToken = jwt.sign(
      {
        user_id: row[0]?.id,
        email: row[0]?.email,
        roleId: row[0]?.roleId,
        companyId: row[0]?.companyId,
        company_type: rows[2][0].company_type,
        is_group_company: rows[2][0].is_group_company === 1,
        group_name: rows[2][0].group_name,
      },
      process.env.SECRET_KEY,
      { expiresIn: "10h" }
    );

    return {
      statusCode: 200,
      success: true,
      error: false,
      message: "The company details have been successfully inserted.",
      data: {
        company_id: rows[2][0].company_id,
        roleId: rows[1][0].role_id,
        companyLogo: `${process.env.PROTOCOL}://${req.get(
          "host"
        )}/${rows[2][0].logo_url?.replace(/\\/g, "/")}`,
        company_type: rows[2][0].company_type,
        is_group_company: rows[2][0].is_group_company === 1,
        group_name: rows[2][0].group_name,
        token: theToken,
      },
    };
  }
};
exports.SubCompanyRegistration = async (req, res, next) => {
  const userDetails = req.user;
  let domain = null;
  let email = req.body.companyEmail;
  const atIndex = email.indexOf("@");
  domain = email.substring(atIndex);

  const payload = req.body;

  let finalPath = null;

  if (req.files && req.files.length > 0 && req.files[0]) {
    finalPath = req.files[0].path;
  } else {
    finalPath = "src/uploads/product_logo.svg";
  }
  const businessData = req.body.business || [];
  const dataArray = businessData;

  const [rows] = await createSubCompany(
    payload,
    userDetails,
    domain,
    finalPath
  );
  console.log(rows, "rows");
  const companyData = rows[0];

  if (companyData.response === "fail") {
    throw new ValidationException("This company details already exist.");
  }

  const companyId = companyData.company_id;
  await addBusinesMapping(companyId, dataArray, userDetails);
  return {
    success: true,
    error: false,
    message: "The company details have been successfully inserted.",
    data: {
      company_id: companyId,
    },
  };
};

exports.EditCompanyRegistration = async (req, res, next) => {
  const userDetails = req.user;
  const companyId = req.body.companyId;
  let domain = null;
  let email = req.body.companyEmail;
  const atIndex = email.indexOf("@");
  domain = email.substring(atIndex);
  const comrows = await getUrlByCompany(companyId);
  if (comrows.length === 0) {
    throw new ValidationException("Invalid request !");
  }
  const logoPath = comrows[0].logo_url;

  let finalPath = null;

  if (logoPath) {
    const path = logoPath;
    fs.unlink(path, (err) => {
      if (err) {
        console.error("Error deleting file:", err);
        // return;
      }
      console.log("File deleted successfully");
    });
  }

  if (req.files && req.files[0] && req.files[0]?.path) {
    finalPath = req.files[0]?.path;
  } else {
    finalPath = logoPath;
  }

  const rows = await updateSubCompany(
    req.body,
    userDetails,
    domain,
    finalPath,
    companyId
  );
  const rows1 = await getUrlByCompany(companyId);
  let filepath = rows1[0].logo_url;
  if (filepath) {
    filepath = filepath.replace(/\\/g, "/");
  }
  if (rows.affectedRows === 1) {
    return {
      statusCode: 201,
      success: true,
      message: "The company details has been successfully updated.",
      data: rows,
      logoUrl: `${process.env.PROTOCOL}://${req.get("host")}/${filepath}`,
    };
  } else {
    throw new ValidationException("Invalid request !");
  }
};

exports.DeleteSubCompany = async (req, res, next) => {
  const companyId = req.body.companyId;
  const userDetails = req.user;

  const result = deleteSubCompany(companyId, userDetails);
  if (result[0][0].response === "success") {
    return {
      success: true,
      message: "The company has been successfully deleted.",
      data: result[0],
    };
  } else {
    return {
      success: false,
      message: "Invalid request",
      data: result,
    };
  }
};

exports.GetCompanyDetailsById = async (req, res, next) => {
  const companyId = req.body.companyId;
  const rows = await getUrlByCompany(companyId);
  if (rows.length === 1) {
    return {
      success: true,
      message: "The company details has been successfully inserted.",
      data: rows[0],
    };
  } else {
    throw new NotFoundException("No company Found!");
  }
};
exports.GetCompanyDetailsByGroupName = async (req, res, next) => {
  const userDetails = req.user;
  let group_name = null;
  if (userDetails.is_group_company) {
    group_name = userDetails.group_name;
  }

  const roleRow = await mysqlPool.query("call sp_getCompanyList(?,?)", [
    group_name,
    userDetails.companyId,
  ]);
  if (roleRow.length == 0) {
    throw new ValidationException("No company Found!");
  }

  return {
    message: "Companies Fetched!",
    data: roleRow[0],
  };
};

exports.GetCompanyByGroupName = async (req, res, next) => {
  const userDetails = req.user;
  let group_name = null;
  if (userDetails.is_group_company) {
    group_name = userDetails.group_name;
  }

  const roleRow = await getCompanyByGroup(userDetails);
  if (roleRow.length == 0) {
    throw new ValidationException("No company Found!");
  }
  return {
    message: "Companies Fetched!",
    data: roleRow[0],
  };
};

exports.GetIndustryTypes = async (req, res, next) => {
  const row = await GetIndustryType();
  return {
    message: "Industry Types fetched",
    success: true,
    data: row,
  };
};

exports.GetEmployeeCount = async (req, res, next) => {
  const row = await GetEmployeeCounts();
  return {
    message: "Employee Count Fetched",
    success: true,
    data: row,
  };
};

exports.GetCompanyType = async (req, res, next) => {
  const row = await GetCompanyTypes();
  return {
    message: "Company Type Fetched.",
    success: true,
    data: row,
  };
};

exports.GetTaxTypes = async (req, res, next) => {
  const { p_country_id } = req.body || null;
  const row = await GetTaxTypes(p_country_id);
  return {
    message: "Tax types Fetched",
    success: true,
    data: row,
  };
};
exports.AddBusiness = async (req, res, next) => {
  const userDetails = req.user;
  const { businessName } = req.body;
  if (!businessName) {
    throw new ValidationException("Business name and group name are required");
  }
  const data = await addBusiness(businessName, userDetails);
  console.log(data);
  return {
    success: true,
    message: "Business added successfully",
  };
};

exports.GetBusiness = async (req, res, next) => {
  const userDetails = req.user;
  const data = await getBusiness(userDetails);
  if (data.length === 0) {
    throw new NotFoundException("No business data found");
  }

  return {
    success: true,
    data: data[0],
  };
};

exports.EditBusiness = async (req, res, next) => {
  const userDetails = req.user;
  const { businessId, businessName } = req.body;
  if (!businessId || !businessName) {
    throw new ValidationException(
      "Business ID, name, and group name are required"
    );
  }
  const data = await updateBusiness(businessId, businessName, userDetails);
  return {
    success: true,
    message: "Business updated successfully",
  };
};

exports.ActivateBusiness = async (req, res, next) => {
  const userDetails = req.user;
  const { businessId } = req.body;
  if (!businessId) {
    throw new ValidationException("Business ID is required");
  }
  const data = await activeBusiness(businessId, userDetails);
  return {
    success: true,
    message: "Business activated successfully",
  };
};

exports.DeactivateBusiness = async (req, res, next) => {
  const userDetails = req.user;
  const { businessId } = req.body;
  if (!businessId) {
    throw new ValidationException("Business ID is required");
  }
  const data = await deactiveBusiness(businessId, userDetails);
  return {
    success: true,
    message: "Business deactivated successfully",
  };
};

exports.DeleteBusiness = async (req, res, next) => {
  const userDetails = req.user;
  const { businessId } = req.body;
  console.log(userDetails, businessId);
  if (!businessId) {
    throw new ValidationException("Business ID is required");
  }
  const data = await deleteBusiness(businessId, userDetails);
  return {
    success: true,
    message: "Business deleted successfully",
  };
};
