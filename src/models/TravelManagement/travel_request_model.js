const moment = require("moment");
const database = require("../BaseModel")
const { decrypt } = require("../../../utils/encryption");

const insert_travel_request = async (req) => {
  const journeyDetailsJson = JSON.parse(
    JSON.stringify(req.body.p_journey_details)
  );
  const original_name =
    req.file && req.file.originalname ? req.file.originalname : null;
  return database.query(
    "CALL EA_ADMIN_INSERT_TRAVEL_REQUEST_DETAILS(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
    [
      req.body.p_user_id,
      req.body.p_traveller_name,
      req.body.p_company_id,
      req.body.p_traveller_employee_id,
      req.body.p_travel_mode_id,
      req.body.p_travel_type_id,
      original_name,
      req.body.p_remarks,
      req.body.p_save_later,
      journeyDetailsJson,
      req.body.p_travel_id,
      parseInt(req.body.p_approval_id),
      req.body.p_supervisor_name,
      req.body.p_supervisor_id,
      req.body.p_reason_for_change,
      req.body.p_department,
      req.body.p_sub_department,
      req.body.p_travel_reason,
      `[${req.body.p_vendor_id}]`,
    ]
  );
};
// =========================================================================
const insert_vendor_details = async(payload, userDetails) => {
  const { user_id } = userDetails;
  let results = [];
  for (const item of payload) {
    const {
      reference_id,
      travel_id,
      journey_id,
      vendorName,
      journeyDate,
      fromPlace,
      toPlace,
      flightName,
      journeyClass,
      stops,
      totalAmount,
      document,
      remark,
      TRVD_ID,
      TRVD_REFERENCE_ID,
      TRVD_JOURNEY_DETAILS_ID,
    } = item;
    const formatdate = new Date(journeyDate);
    const result = await database.query(
      "CALL EA_ADMIN_INSERT_VENDOR_DETAILS(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
      [
        TRVD_REFERENCE_ID || reference_id,
        travel_id || null,
        TRVD_JOURNEY_DETAILS_ID || journey_id,
        vendorName,
        formatdate,
        fromPlace,
        toPlace,
        flightName,
        journeyClass || null,
        stops || null,
        parseInt(totalAmount, 10) || null,
        document || null,
        remark,
        0,
        user_id,
        TRVD_ID || null,
      ]
    );

    results.push(result);
  }
  return results;
};
// ============================================================================
const get_by_user_id = async (req, userDetails) => {
  const formattedDate = req.body.from_date
    ? moment(req.body.from_date).format("YYYY-MM-DD")
    : null;
  const formattedDate2 = req.body.to_date
    ? moment(req.body.to_date).format("YYYY-MM-DD")
    : null;

  return database.query(
    "CALL EA_ADMIN_GET_ALL_DETAILS_BY_ACCOUNT_ID(?,?,?,?,?,?,?)",
    [
      req.body.p_user_id,
      req.body.p_limit,
      formattedDate,
      formattedDate2,
      req.body.travelMode,
      userDetails.role_name,
      userDetails.email,
    ]
  );
};

const get_by_id = async (req, file_name) => {
  return database.query("CALL EA_ADMIN_GET_BY_ID_DETAILS(?,?)", [
    req.body.p_reference_id,
    req.body.p_limit,
  ]);
  
};

const book_vendor = async (payload) => {
  let results = [];
  for (let i = 0; i < payload.length; i++) {
    const result = await database.query("CALL EA_ADMIN_BOOK_VENDOR(?,?,?)", [
      payload[i].TRVD_ID,
      payload[i].TRVD_REFERENCE_ID,
      payload[i].TRVD_JOURNEY_DETAILS_ID,
    ]);
    results.push(result);
  }
  return results;
};

const final_hod = async (req) => {
  return database.query(
    "CALL EA_ADMIN_FINAL_HOD_APPROVAL(?,?,?,?)",
    [
      req.body.p_reference_id,
      req.body.p_STATUS,
      req.body.p_remarks,
      req.body.p_user_id,
    ]
  );
};
const final_hod1 = async (req) => {
  const decrytid = await decrypt(req.params.p_reference_id);
  const decryptUser = await decrypt(req.params.p_user_id);
  return database.query(
    "CALL EA_ADMIN_FINAL_HOD_APPROVAL(?,?,?,?)",
    [decrytid, req.params.p_STATUS, req.params.p_remarks, decryptUser]
  );
};

const prerefeences_details_insert = async (req) => {
  const files_document =
    req.file && req.file.originalname ? req.file.originalname : null;
  return database.query(
    "CALL EA_ADMIN_PREREFERENCES_DETAILS_BY_ID(?,?,?,?,?,?,?,?)",
    [
      req.body.traveller_id,
      req.body.traveller_name,
      files_document,
      req.body.flight_name,
      req.body.journey_class,
      req.body.meals,
      req.body.id,
      req.body.user_id,
    ]
  );
};
const prerefeences_details_get = async (req) => {
  return database.query("CALL EA_ADMIN_PREFERENCES_ID(?)", [
    req.body.id,
  ]);
};
module.exports = {
  insert_travel_request,
  insert_vendor_details,
  get_by_user_id,
  get_by_id,
  final_hod,
  book_vendor,
  final_hod1,
  prerefeences_details_insert,
  prerefeences_details_get,
};