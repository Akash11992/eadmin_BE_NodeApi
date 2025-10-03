const database = require("../BaseModel");

const getCategoryDropdown = async (req) => {
  const userDetails = req.user;
  return database.query(`CALL sp_get_vendor_categories_dropdown(?,?)`, [
    userDetails.companyId,
    req.body.categorie_id || null,
  ]);
};

const getVendorlists = async (req) => {
  const userDetails = req.user || null;
  const payload = req.body || null;
  return database.query("CALL sp_get_vendorLists(?, ?,?,?)", [
    userDetails?.companyId || null,
    userDetails?.user_id || null,
    payload?.fromDate || null,
    payload?.toDate || null,
  ]);
};

const getVendorById = async (req) => {
  const userDetails = req.user;
  return database.query(`CALL sp_get_vendor_by_id(?, ?)`, [
    userDetails.companyId || null,
    req.body.vendorId,
  ]);
};

const createVendorDetails = async (req, vendorData) => {
  const userDetails = req.user;
  return database.query(
    `CALL sp_insert_vendor_details(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [
      userDetails.companyId,
      vendorData.vendorId,
      vendorData.supplierCode,
      vendorData.accountCode,
      vendorData.accountType,
      vendorData.categoryId,
      vendorData.subCategoryId,
      vendorData.description,
      vendorData.shortHeading,
      vendorData.firstName,
      vendorData.lastName,
      vendorData.lookup,
      vendorData.status,
      vendorData.preferredVendor,
      vendorData.a1 || null,
      vendorData.t1 || null,
      vendorData.addressLine,
      vendorData.city,
      vendorData.state,
      vendorData.postalCode,
      vendorData.country,
      vendorData.stateCode,
      vendorData.phoneNo,
      vendorData.mobileNo,
      vendorData.emailId,
      userDetails.user_id,
      vendorData.bankName,
      vendorData.bankBranch,
      vendorData.bankSortCode,
      vendorData.bankAccountName,
      vendorData.bankAccountNo,
      vendorData.taxId,
      vendorData.response_id,
      vendorData.ccEmails,
    ]
  );
};

// Update vendor details
const updateVendorDetails = async (req, params) => {
  const userDetails = req.user;
  console.log(params.ccEmails.join(","))
  return database.query(
    `CALL sp_update_vendor_details(?, ?, ?, ?, ?, ?,?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,?)`,
    [
      userDetails.companyId,
      params.vendor_id,
      params.supplier_code,
      params.account_code,
      params.account_type,
      params.category_id,
      params.sub_category_id,
      params.description,
      params.first_name,
      params.last_name,
      params.status,
      params.preferred_vendor,
      params.addr_line,
      params.city,
      params.state,
      params.postal_code,
      params.country,
      params.phone_no,
      params.mobile_no,
      params.email_id,
      userDetails.user_id,
      params.bank_name,
      params.bank_branch,
      params.bank_sort_code,
      params.bank_ac_name,
      params.bank_ac_no,
      params.tax_id,
      params.response_id,
      params.ccEmails.join(","),
    ]
  );
};

const deleteVendorDetails = async (req) => {
  const userDetails = req.user;

  return database.query("CALL sp_delete_vendor_details(?,?,?)", [
    userDetails.companyId,
    req.body.vendorId,
    userDetails.user_id,
  ]);
};
module.exports = {
  getCategoryDropdown,
  createVendorDetails,
  getVendorlists,
  getVendorById,
  updateVendorDetails,
  deleteVendorDetails,
};
