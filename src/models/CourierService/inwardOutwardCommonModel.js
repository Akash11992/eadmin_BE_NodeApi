const database = require("../BaseModel")
const getShipperDropdown = async () => {
  return database.queryOne('CALL sp_admin_user_dropdown()');
};

const getVendorCompanyDropdown = async () => {
  return database.queryOne('CALL sp_get_vendor_company_dropdown()');
};
const getDepartmentDropdown = async (useId, designation_id) => {
  return database.queryOne('CALL sp_get_user_department(?,?)', [useId, designation_id]);
}
const getDestinationDropdown = async (Pincode) => {
  return database.queryOne('CALL get_sp_destination_pin(?)', [Pincode]);
}
const getReceiverDropdown = async () => {
  return database.queryOne('CALL sp_get_receiver_details()');
};
const getReasonDropdown = async () => {
  return database.queryOne('CALL sp_get_courierErrorMast()');
};
module.exports = { getShipperDropdown, getReasonDropdown, getVendorCompanyDropdown, getReceiverDropdown, getDepartmentDropdown, getDestinationDropdown }