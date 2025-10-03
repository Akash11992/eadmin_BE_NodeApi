const moment = require("moment");
const database = require("../BaseModel");
const adminhelpdeskDropdown = async (payload, userDetails) => {
  const { type, id } = payload;
  const p_id = id === "" ? null : id;
  return database.queryOne("CALL admin_helpdesk_dropdown(?,?,?)", [
    type,
    p_id,
    userDetails.companyId,
  ]);
};

const getAllTicketsData = async (payload, userDetails) => {
  const { priority, status, id, owner, fromDate, endDate, page, group, mode } =
    payload;
  const p_priority = priority ? priority : null;
  const p_status = status ? status : null;
  const p_id = id ? id : null;
  const p_owner = owner ? owner : null;
  const formattedDate = fromDate ? moment(fromDate).format("YYYY-MM-DD") : null;
  const formattedDate2 = endDate ? moment(endDate).format("YYYY-MM-DD") : null;
  const p_group = group ? group : null;
  return database.queryOne(
    "CALL ambit_adminHelpDesk_get_tickets(?,?,?,?,?,?,?,?,?,?,?,?)",
    [
      userDetails.role_name,
      userDetails.user_id,
      userDetails.companyId,
      p_priority,
      p_status,
      p_id,
      p_owner,
      formattedDate, // Extracts only 'YYYY-MM-DD'
      formattedDate2, // Extracts only 'YYYY-MM-DD'
      page,
      p_group,
      mode
    ]
  );
};
const getAllTicketsDataForMail = async () => {
  return database.queryOne(
    "CALL sp_get_ambit_adminHelpDesk_for_mail_tickets()"
  );
};
const insertTicketDetails = async (payload, userDetails) => {
  const {
    type,
    group,
    ticketOwner,
    ticketMedium,
    days,
    escalationEmail,
    priority,
    email,
    subject,
    status,
    service,
    building,
    Description,
    location,
  } = payload;
  const isAssigned = ticketOwner?.length > 0 ? 1 : 0;
  return database.queryOne(
    "CALL ambit_adminHelpDeskInsertDetails(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,?,?,?,?,?,?)",
    [
      type,
      group,
      ticketOwner.join(","),
      ticketMedium,
      days,
      escalationEmail,
      priority,
      email,
      subject,
      status,
      service,
      building,
      Description,
      userDetails.user_id,
      userDetails.companyId,
      isAssigned,
      userDetails.name,
      userDetails.email,
      location,
      null,
    ]
  );
};

const getTicketsDataById = async (id) => {
  return database.query("CALL ambit_adminHelpDesk_get_ticket_by_id(?)", [id]);
};

const getEmailById = async (id) => {
  return database.queryOne("CALL ambit_adminHelpDesk_get_email_by_id(?)", [id]);
};
const updateTicketDetails = async (payload, userDetails) => {
  const {
    type,
    group,
    ticketOwner,
    ticketMedium,
    days,
    escalationEmail,
    priority,
    status,
    service,
    building,
    content,
    Description,
    location,
    subject,
    attachment,
    vendor,
    po,
    dateOfCompletion,
    dateOfPayment,
    cost,
    approvedBy,
  } = payload.form;

  const page = payload.type;
  const ticketID = payload.ticketID;
  const { user_id, companyId } = userDetails;
  const owner = ticketOwner?.length === 0 ? null : ticketOwner.join(",");
  return database.query(
    "CALL ambit_adminHelpDesk_update_ticket(?,?,?,?,?, ?, ?, ?, ?, ?, ?, ?, ?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
    [
      ticketID,
      type,
      group,
      owner,
      ticketMedium,
      days,
      escalationEmail,
      priority,
      null,
      status,
      service,
      building,
      user_id,
      companyId,
      page,
      content,
      Description,
      location,
      subject,
      attachment,
      po || null,
      vendor || null,
      dateOfCompletion || null,
      dateOfPayment || null,
      cost || null,
      approvedBy || null,
      payload.approver_status || null,
    ]
  );
};

const getDashboardDetails = async (payload, userDetails) => {
  const { group, owner, filter_type } = payload;
  const { role_name, user_id } = userDetails;
  const p_owner = owner ? owner : null;
  return database.queryOne(
    "CALL ambit_adminHelpDesk_get_dashboard_details(?,?,?,?,?)",
    [user_id, role_name, group, p_owner, filter_type || null]
  );
};
const insertTicketDetailsForEmail = async (payload) => {
  const {
    type,
    group,
    ticketOwner,
    ticketMedium,
    days,
    escalationEmail,
    priority,
    email,
    subject,
    service,
    building,
    Description,
    sender_name,
    sender_email,
    location,
    files,
  } = payload;
  const fileData = JSON.stringify(files);
  const isAssigned = ticketOwner?.length > 0 ? 1 : 0;
  return database.queryOne(
    "CALL ambit_adminHelpDeskInsertDetails(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,?,?,?,?,?,?)",
    [
      type,
      group,
      ticketOwner.join(","),
      ticketMedium,
      days,
      escalationEmail,
      priority,
      email,
      subject,
      1,
      service,
      building,
      Description,
      null,
      null,
      isAssigned,
      sender_name,
      sender_email,
      location,
      fileData,
    ]
  );
};

const approvalRequest = async (type, id) => {
  return database.queryOne(
    "CALL ambit_adminHelpDesk_repair_approval_details(?,?)",
    [type, id]
  );
};
module.exports = {
  adminhelpdeskDropdown,
  getAllTicketsData,
  insertTicketDetails,
  getTicketsDataById,
  getEmailById,
  updateTicketDetails,
  getAllTicketsDataForMail,
  getDashboardDetails,
  insertTicketDetailsForEmail,
  approvalRequest
};
