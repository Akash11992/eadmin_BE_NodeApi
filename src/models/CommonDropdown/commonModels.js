const database = require("../BaseModel");

const getCountriesDropdown = async () => {
  return database.queryOne("CALL AMBIT_COUNTRIES_DROPDOWN()");
};

const getStatesDropdown = async (countryId) => {
  return database.queryOne("CALL AMBIT_STATES_DROPDOWN_SP(?)", [
    countryId,
  ]);

};

const getCitiesDropdown = async (countryId, stateId) => {
  return database.queryOne("CALL AMBIT_CITIES_DROPDOWN_SP(?,?)", [
    countryId,
    stateId,
  ]);
};

const getPagesDropdowns = async (name) => {
  return database.queryOne("CALL Ambit_getAllDropDown_LookUp_SP(?)", [
    name.name,
  ]);
};

const getAllDesignations = async () => {
  return database.queryOne("CALL sp_getDesignation()");
};
const getDestination = async (Pincode) => {
  return database.queryOne("CALL get_sp_destination_pin(?)", [
    Pincode,
  ]);
};
const getEmployeeName = async (user_id) => {
  return database.queryOne("CALL sp_getUserByUserID(?)", [user_id]);
};
const getEmployeeId = async (full_name) => {
  return database.queryOne("CALL sp_getUserByFullName(?)", [
    full_name || null, // Pass `null` if full_name is empty
  ]);
};

const getEmployeeListDropdownCreatedBy = async (created_by) => {
  return database.queryOne("CALL sp_getUsersListCreateBy(?)", [
    created_by,
  ]);
};

const getDepartmentData = async (deptCode, busineesId) => {
  return database.queryOne(
    "CALL sp_GetDepartmentSubDepartmentData(?,?)",
    [busineesId, deptCode]
  );
};

const getPincode = async () => {
  return database.queryOne("CALL sp_get_pincode()");
};

const insertPincode = async (pincodeDetails) => {
  const {
    Pincode,
    Area,
    Description,
    State_Description,
    CD,
    Product,
    Type,
    create_by,
  } = pincodeDetails;
  // Call the stored procedure with the provided details
  return database.query(
    "CALL sp_insert_pin_mst(?, ?, ?, ?, ?, ?, ?, ?)",
    [
      Pincode,
      Area,
      Description,
      State_Description,
      CD,
      Product,
      Type,
      create_by,
    ]
  );
};

const editPincode = async (pincodeDetails) => {
  const {
    pincodeId,
    Pincode,
    Area,
    Description,
    State_Description,
    CD,
    Product,
    Type,
    update_by,
    userDetails,
  } = pincodeDetails;

  return database.query(
    "CALL sp_update_pin_mst(?, ?, ?, ?, ?, ?, ?, ?,?)",
    [
      pincodeId,
      Pincode,
      Area,
      Description,
      State_Description,
      CD,
      Product,
      Type,
      userDetails.user_id,
      update_by,
    ]
  );
};


const deletePincodeModel = async ({ Pincode, delete_by }) => {
  return database.queryOne("CALL sp_delete_pin_mst(?, ?)", [
    Pincode,
    delete_by,
  ]);
};

const getCompanyDetails = async () => {
  return database.queryOne(
    "CALL sp_get_company_details_from_company_master()"
  );
};

const getvendorCompanyDetails = async (req) => {
  return database.queryOne("CALL sp_get_vendor_details(?)", [
    req.body.sub_category_id,
  ]);
};
const getUserDetailWithRmId = async (req) => {
  return database.queryOne("CALL sp_get_user_with_rm(?)", [
    req.body.rm_empid,
  ]);
};
module.exports = {
  getCountriesDropdown,
  getStatesDropdown,
  getCitiesDropdown,
  getPagesDropdowns,
  getAllDesignations,
  getDestination,
  getEmployeeName,
  getEmployeeId,
  getDepartmentData, // Add this to the exports
  getPincode,
  insertPincode,
  editPincode,
  deletePincodeModel,
  getCompanyDetails,
  getvendorCompanyDetails,
  getEmployeeListDropdownCreatedBy,
  getUserDetailWithRmId,
};
