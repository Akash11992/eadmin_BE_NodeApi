const adminHelpDeskModel = require("../../models/AdminHelpdesk/adminHelpdeskModel");
const NotFoundException = require("../../../exceptions/notFoundException");
const { ROLE_ENUM } = require("../../../enum/userRole");
const DatabaseException = require("../../../exceptions/databaseException");
const {
  RepairTemplate,
} = require("../../../templates/Repair&Maintenace/RepairTemplate");
const { EMAIL } = require("../../../enum/repairMaintenance");
const { insertScheduler } = require("../../models/Scheduler/scheduleModel");
const { APPROVE_TYPE } = require("../../../enum/officeSupply");
const {
  generateHtmlTemplate,
} = require("../../../templates/EmailApproval/emailApprovalTemplate");

const adminhelpdeskDropdown = async (req, res) => {
  const payload = req.body;
  const userDetails = req.user;
  const adminhelpdesk = await adminHelpDeskModel.adminhelpdeskDropdown(
    payload,
    userDetails
  );
  if (adminhelpdesk.length === 0) {
    throw new NotFoundException("No data found for this adminhelpdesk");
  }

  return adminhelpdesk;
};

const getTicketDetails = async (req, res) => {
  const payload = req.body;
  console.log(payload, "payload");
  const userDetails = req.user;
  let allocate = false;

  const getTicketDetails = await adminHelpDeskModel.getAllTicketsData(
    payload,
    userDetails
  );

  if (
    userDetails.role_name === ROLE_ENUM.ADMIN ||
    userDetails.role_name === ROLE_ENUM.HELPDESK_ADMIN
  ) {
    allocate = true;
  }
  if (getTicketDetails.length === 0) {
    return {
      message: "No data found",
      getTicketDetails,
      allocate,
    };
  } else {
    return {
      getTicketDetails,
      allocate,
    };
  }
};
const getTicketDetailsForMail = async (req, res) => {
  const getTicketDetails = await adminHelpDeskModel.getAllTicketsDataForMail();
  if (getTicketDetails.length === 0) {
    throw new NotFoundException(" No data found");
  }
  return getTicketDetails;
};

const insertTicketDetails = async (req, res) => {
  const payload = req.body;
  const userDetails = req.user;
  const results = await adminHelpDeskModel.insertTicketDetails(
    payload,
    userDetails
  );
  const { result, ID } = results[0];
  if (result === 1) {
    return { success: "true", message: "Ticket Raise Successfully", id: ID };
  } else {
    throw new DatabaseException("Failed to raise ticket , Please Try Again.");
  }
};

const getTicketsDataById = async (req, res) => {
  const id = req.params;
  const getTicketsDataById = await adminHelpDeskModel.getTicketsDataById(id);
  const ticketData = getTicketsDataById[0];
  const replyData = getTicketsDataById[1];
  const repairData = getTicketsDataById[2];
  if (ticketData.length > 0) {
    for (let i = 0; i < ticketData.length; i++) {
      const files = ticketData[i].files;
      if (Array.isArray(files)) {
        for (let j = 0; j < files.length; j++) {
          const url = files[j].attachment;
          const name = url.substring(url.lastIndexOf("/") + 1);
          files[j].name = name;
        }
      }
    }
  }

  if (repairData.length > 0) {
    for (let i = 0; i < repairData.length; i++) {
      const filepath = repairData[i].filepath;
      if (filepath) {
        const files = filepath.split(",").map((f) => {
          const trimmed = f.trim();
          const name = trimmed.substring(trimmed.lastIndexOf("/") + 1);
          const url = `${process.env.PROTOCOL}://${req.get("host")}${trimmed}`;
          return { name, url };
        });
        repairData[i].files = files;
      } else {
        repairData[i].files = [];
      }
    }
  }

  const result = {
    ticketData,
    replyData,
    repairData,
  };

  return result;
};

const getEmailById = async (req, res) => {
  const id = req.params;
  const getEmailById = await adminHelpDeskModel.getEmailById(id);
  return getEmailById;
};

const updateTicketDetails = async (req, res) => {
  const payload = req.body;
  const userDetails = req.user;
  const files = req.files || null;
  const results = await adminHelpDeskModel.updateTicketDetails(
    payload,
    userDetails
  );
  console.log(files, "files");

  if (results[0][0]?.id && payload.flag === "repair") {
    const html = await RepairTemplate(
      results[0][0],
      userDetails,
      results[0][0]?.id
    );
    const emailpayload = {
      to:
        payload.form.approvedBy == 1
          ? EMAIL.ONE
          : payload.form.approvedBy == 2
          ? EMAIL.TWO
          : null,
      subject: `TicketID-${payload.ticketID}: Repair & Maintenance Request Approval`,
      content: html,
      is_file_upload: 1,
      cc: null,
    };
    const fileDetails = files;
    await insertScheduler(emailpayload, userDetails, fileDetails);
  }
  const result = {
    id: results[0][0]?.id,
    success: true,
    message: "Ticket Updated Successfully",
  };
  return result;
};

const getDashboardDetails = async (req, res) => {
  const payload = req.body;
  const userDetails = req.user;
  let ticketOwner = false;

  const getTicketDetails = await adminHelpDeskModel.getDashboardDetails(
    payload,
    userDetails
  );
  if (getTicketDetails.length === 0) {
    throw new NotFoundException(" No data found");
  }
  if (userDetails.role_name === ROLE_ENUM.ADMIN) {
    ticketOwner = true;
  }
  const result = {
    data: getTicketDetails[0].dashboard_details,
    ticketOwner,
  };
  return result;
};

const insertTicketDetailsForEmail = async (req, res) => {
  const payload = req.body;
  const results = await adminHelpDeskModel.insertTicketDetailsForEmail(payload);
  const { result, ID } = results[0];
  if (result === 1) {
    return { success: "true", message: "Ticket Raise Successfully", id: ID };
  } else {
    throw new DatabaseException("Failed to raise ticket , Please Try Again.");
  }
};
const repairApproval = async (req, res) => {
  const payload = req.query;

  const result = await adminHelpDeskModel.approvalRequest(
    payload.type,
    payload.id
  );

  const status = result[0].status;
  const isApproved = status === 1 ? true : false;
  const isAlreadySubmitted = status === 0 ? true : false;

  const html = generateHtmlTemplate(
    isAlreadySubmitted
      ? APPROVE_TYPE.SUBMIT_NOT_ALLOWED
      : isApproved
      ? APPROVE_TYPE.APPROVED_SUCCESS
      : APPROVE_TYPE.APPROVED_REJECT,
    isAlreadySubmitted ? APPROVE_TYPE.ALREADY_SUBMIT_MESSAGE : result[0].result,
    isAlreadySubmitted ? "⚠️" : isApproved ? "✔" : "✘",
    isAlreadySubmitted ? "#ffc107" : isApproved ? "#4caf50" : "#f44336"
  );
  return res.send(html);
};
module.exports = {
  adminhelpdeskDropdown,
  getTicketDetails,
  insertTicketDetails,
  getTicketsDataById,
  getEmailById,
  updateTicketDetails,
  getTicketDetailsForMail,
  getDashboardDetails,
  insertTicketDetailsForEmail,
  repairApproval,
};
