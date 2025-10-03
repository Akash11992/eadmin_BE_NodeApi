const database = require("../BaseModel");

const insertUpdateLicense = (payload, userDetails) => {
  const {
    nameOfEstablishment,
    type,
    licenseNo,
    regionWard,
    period,
    renewalDate,
    remark,
    serviceVendor,
    Company,
    id,
    others_license_Types,
  } = payload;
  const jsonString = JSON.stringify(Company);
  const { companyId, user_id } = userDetails;

  return database.queryOne(
    "CALL ambit_amc_license_insert_update(?,?,?,?,?,?,?,?,?,?,?,?,?)",
    [
      user_id,
      companyId,
      nameOfEstablishment,
      type,
      licenseNo,
      regionWard,
      period,
      renewalDate,
      id,
      jsonString,
      serviceVendor,
      remark,
      others_license_Types || null,
    ]
  );
};

const getLicenseDetails = (payload, userDetails) => {
  const { fromDate, toDate, licenseType, regionWard, period, id } = payload;
  const { role_name, user_id } = userDetails;

  return database.queryOne(
    "CALL ambit_amc_get_license_details(?,?,?,?,?,?,?,?)",
    [
      user_id,
      role_name,
      id,
      fromDate || null,
      toDate || null,
      licenseType || null,
      regionWard || null,
      period || null,
    ]
  );
};
const deleteLicense = (payload, userDetails) => {
  console.log(payload,"payload")
  const { user_id } = userDetails;
  return database.queryOne("CALL ambit_amc_license_delete(?,?)", [
    payload,
    user_id,
  ]);
};

module.exports = { insertUpdateLicense, getLicenseDetails, deleteLicense };
