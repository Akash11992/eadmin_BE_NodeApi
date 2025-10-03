const database = require("../BaseModel");

const insertCompanyRegistration = async (
  payload,
  userDetails,
  domain,
  finalPath
) => {
  return database.query(
    "CALL sp_createCompany (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
    [
      0,
      payload.companyName,
      payload.companyEmail,
      payload.contact || null,
      payload.portal,
      payload.industryId,
      payload.employeeCountId,
      payload.taxTypId === "null" ? null : payload.taxTypId,
      payload.taxInfo === "null" ? null : payload.taxInfo,
      payload.countryId,
      payload.stateId,
      payload.cityId,
      payload.postalCode,
      payload.address,
      userDetails.user_id,
      domain,
      finalPath,
      "c",
      payload.company_type_id,
      payload.is_group_company,
      payload.group_name,
    ]
  );
};

const updateCompanyId = (payload, userDetails) => {
  return database.query("CALL sp_update_company_id_Inreg_users(?,?,?)", [
    payload.company_id,
    userDetails.user_id,
    payload.group_name,
  ]);
};
const updateLogoUrl = (payload, finalPath) => {
  return database.query("CALL sp_update_logourl_Incompanyregistration(?,?)", [
    payload.company_id,
    finalPath,
  ]);
};

const updateRoleId = (payload, payload2) => {
  return database.query("CALL sp_update_role_id_Inreg_users(?,?)", [
    payload.company_id,
    payload2.role_id,
  ]);
};

const getUserAndCompanyDetails = (userDetails) => {
  return database.query("CALL sp_get_user_and_company_details(?)", [
    userDetails.email,
  ]);
};

const createSubCompany = (payload, userDetails, domain, finalPath) => {
  return database.query(
    "CALL sp_createSubCompany(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
    [
      payload.companyName,
      payload.companyEmail,
      payload.contact || null,
      payload.portal,
      payload.industryId,
      payload.employeeCountId,
      payload.taxTypId === "null" ? null : payload.taxTypId,
      payload.taxInfo === "null" ? null : payload.taxInfo,
      payload.countryId,
      payload.stateId,
      payload.cityId,
      payload.postalCode,
      payload.address,
      userDetails.user_id,
      domain,
      finalPath,
      "c",
      payload.company_type_id,
      "0",
      userDetails.group_name,
    ]
  );
};
const addBusinesMapping = (companyId, dataArray, userDetails) => {
  for (const element of dataArray) {
    return database.query("CALL sp_addBusinessCompanyMapping(?,?,?,?)", [
      companyId,
      element,
      userDetails.group_name,
      userDetails.user_id,
    ]);
  }
};
const getUrlByCompany = (companyId) => {
  return database.query("CALL ambit_get_url_by_company(?)", [companyId]);
};
const updateSubCompany = (
  payload,
  userDetails,
  domain,
  finalPath,
  companyId
) => {
  return database.query(
    "CALL sp_update_sub_company(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
    [
      payload.companyName,
      payload.companyEmail,
      payload.contact,
      payload.portal,
      payload.industryId,
      payload.employeeCountId,
      payload.taxTypId === "null" ? null : payload.taxTypId,
      payload.taxInfo === "null" ? null : payload.taxInfo,
      payload.countryId,
      payload.stateId,
      payload.cityId,
      payload.postalCode,
      payload.address,
      domain,
      finalPath,
      "u", // Action
      userDetails.user_id,
      userDetails.group_name,
      payload.company_type_id,
      companyId, // Company ID
    ]
  );
};
const deleteSubCompany = (companyId, userDetails) => {
  return database.query("CALL sp_deleteSubCompany(?, ?, ?)", [
    companyId,
    "d",
    userDetails.user_id,
  ]);
};

const getCompany = (userDetails) => {
  let group_name = null;
  if (userDetails.is_group_company) {
    group_name = userDetails.group_name;
  }
  return database.query("call sp_getCompanyList(?,?)", [
    group_name,
    userDetails.companyId,
  ]);
};
const getCompanyByGroup = (userDetails) => {
  let group_name = null;
  if (userDetails.is_group_company) {
    group_name = userDetails.group_name;
  }
  return database.query("call sp_GetCompanyByGroupName(?,?)", [
    group_name,
    userDetails.companyId,
  ]);
};

const GetIndustryType = () => {
  return database.query("SELECT * FROM `tbl_industry_type`");
};

const GetEmployeeCounts = () => {
  return database.query("SELECT * FROM `tbl_employee_count`");
};
const GetCompanyTypes = () => {
  return database.query("SELECT * FROM `tbl_company_type`");
};
const GetTaxTypes = (p_country_id) => {
  return database.query("call sp_get_tax_type(?)", [p_country_id]);
};

const addBusiness = (businessName, userDetails) => {
  return database.query("CALL sp_insertBusiness(?, ?, ?)", [
    userDetails.user_id,
    businessName,
    userDetails.group_name,
  ]);
};
const getBusiness = (userDetails) => {
  return database.query("CALL sp_getBusiness(? , ? , ?)", [
    userDetails.user_id,
    userDetails.group_name,
    userDetails.companyId,
  ]);
};
const updateBusiness = (businessId, businessName, userDetails) => {
  return database.query("CALL sp_updateBusiness(?, ?, ?, ?)", [
    businessId,
    businessName,
    userDetails.group_name,
    userDetails.user_id,
  ]);
};
const activeBusiness = (businessId, userDetails) => {
  return database.query("CALL sp_activateBusiness(?, ?)", [
    businessId,
    userDetails.user_id,
  ]);
};
const deactiveBusiness = (businessId, userDetails) => {
  return database.query("CALL sp_deactivateBusiness(?, ?)", [
    businessId,
    userDetails.user_id,
  ]);
};

const deleteBusiness = (businessId, userDetails) => {
  return database.query("CALL sp_deleteBusiness(?, ?)", [
    businessId,
    userDetails.user_id,
  ]);
};
module.exports = {
  insertCompanyRegistration,
  updateCompanyId,
  updateLogoUrl,
  updateRoleId,
  getUserAndCompanyDetails,
  createSubCompany,
  addBusinesMapping,
  getUrlByCompany,
  updateSubCompany,
  deleteSubCompany,
  getCompany,
  getCompanyByGroup,
  GetIndustryType,
  GetEmployeeCounts,
  GetCompanyTypes,
  GetTaxTypes,
  addBusiness,
  getBusiness,
  updateBusiness,
  activeBusiness,
  deactiveBusiness,
  deleteBusiness,
};
