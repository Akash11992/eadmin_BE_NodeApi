const database = require("../../BaseModel");

const insertTravelManagement = async (payload, userDetails) => {
  const {
    company,
    department,
    subDepartment,
    business,
    vendor,
    frequency,
    to,
    cc,
    id,
  } = payload;
  const created_by = userDetails.user_id;
  const p_frequency = frequency ? frequency : null;
  const p_subDepartment = subDepartment ? subDepartment : null;
  const p_business = business || null;
  const p_department = department?.length > 0 ? department?.join(",") : null;
  return database.queryOne(
    "CALL ambit_insert_alert_travel_management(?,?,?,?,?,?,?,?,?,?)",
    [
      company,
      p_department,
      p_subDepartment,
      p_business,
      vendor.join(","),
      p_frequency,
      to,
      cc,
      id,
      created_by,
    ]
  );

};

const getDetails = async (payload) => {
  const { id } = payload;
  return database.queryOne(
    "CALL ambit_get_alert_travel_management(?)",
    [id]
  );

};
const deleteDetails = async (id, userDetails) => {
  return database.queryOne(
    "CALL ambit_delete_alert_travel_management(?,?)",
    [id, userDetails.user_id]
  );
};

const getDropdown = async (payload) => {
  const { type, code, fromDate, endDate } = payload;
  const typeString = Array.isArray(type) ? type.join(',') : type;

  return database.queryOne(
    "CALL ambit_alert_travel_management_dropdown(?,?,?,?)",
    [typeString, code, fromDate, endDate]
  );
};
module.exports = {
  insertTravelManagement,
  getDetails,
  deleteDetails,
  getDropdown,
};
