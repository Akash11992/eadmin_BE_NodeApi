const database = require("../BaseModel");

const insertVisitorDetails = async (visitorDetails, userDetails) => {
  const sql = `
        CALL sp_InsertVisitorDetails(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
  const params = [
    userDetails.companyId,
    visitorDetails.contact_number,
    visitorDetails.visitor_name,
    visitorDetails.v_company_name,
    visitorDetails.emailId,
    visitorDetails.no_of_person || 1,
    visitorDetails.gender,
    visitorDetails.department_id,
    visitorDetails.office_location,
    visitorDetails.meeting_with,
    visitorDetails.purpose_of_visit,
    visitorDetails.card_type,
    visitorDetails.card_no,
    visitorDetails.issued_by,
    visitorDetails.visit_date,
    visitorDetails.in_time,
    visitorDetails.out_time,
    visitorDetails.card_received_by,
    visitorDetails.remark,
    visitorDetails.photo_capture,
    userDetails.user_id,
  ];

  return database.query(sql, params);
};

const getVisitorDetails = async (
  visitorId,
  departmentId,
  start_date,
  end_date,
  appointmentStatus,
  purpose_of_visit
) => {
  return database.queryOne("CALL sp_get_visitor_details(?, ?, ?, ?, ?, ?)", [
    visitorId || null,
    departmentId || null,
    start_date || null,
    end_date || null,
    appointmentStatus || null,
    purpose_of_visit || null,
  ]);
};
const updateVisitorDetails = async (visitorDetails, userDetails) => {
  const sql = `
        CALL sp_update_visitordetails(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

  const params = [
    visitorDetails.visitor_id,
    userDetails.companyId,
    visitorDetails.contact_number,
    visitorDetails.visitor_name,
    visitorDetails.v_company_name,
    visitorDetails.emailId,
    visitorDetails.no_of_person,
    visitorDetails.gender,
    visitorDetails.department_id,
    visitorDetails.office_location,
    visitorDetails.meeting_with,
    visitorDetails.purpose_of_visit,
    visitorDetails.card_type,
    visitorDetails.card_no,
    visitorDetails.issued_by,
    visitorDetails.visit_date,
    visitorDetails.in_time,
    visitorDetails.out_time,
    visitorDetails.card_received_by,
    visitorDetails.remark,
    visitorDetails.photo_capture,
    userDetails.user_id,
  ];
  return database.query(sql, params); // Promise-based query execution
};

async function deleteVisitorManagement(visitor_id) {
  return database.query("CALL sp_delete_visitor_management_sp(?)", [
    visitor_id,
  ]);
}

const getVisitorDetailsByContact = async (contactNumber) => {
  return database.query("CALL get_visitor_details_by_contact(?)", [
    contactNumber,
  ]);
};

module.exports = {
  insertVisitorDetails,
  getVisitorDetails,
  updateVisitorDetails,
  deleteVisitorManagement,
  getVisitorDetailsByContact,
};
