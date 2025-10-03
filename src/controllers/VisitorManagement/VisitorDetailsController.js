const NotFoundException = require("../../../exceptions/notFoundException");
const ValidationException = require("../../../exceptions/validationException");
const {
  insertVisitorDetails,
  getVisitorDetails,
  updateVisitorDetails,
  deleteVisitorManagement,
  getVisitorDetailsByContact,
} = require("../../models/VisitorManagement/VisitorDetailsModel");

const createVisitorDetails = async (req, res) => {
  const userDetails = req.user;
  const visitorDetails = req.body;
  const result = await insertVisitorDetails(visitorDetails, userDetails);
  return {
    message: "Visitor details inserted successfully",
    data: result,
  };
};

const getVisitorDetailslist = async (req, res) => {
  const {
    visitorId,
    departmentId,
    start_date,
    end_date,
    appointmentStatus,
    purpose_of_visit,
  } = req.body || {};
  const visitor = await getVisitorDetails(
    visitorId,
    departmentId,
    start_date,
    end_date,
    appointmentStatus,
    purpose_of_visit
  );

  if (!visitor || visitor.length === 0) {
    throw new NotFoundException("No visitor found");
  }

  return visitor;
};
const updateVisitorsDetails = async (req, res) => {
  const userDetails = req.user;
  const visitorDetails = req.body;
  const result = await updateVisitorDetails(visitorDetails, userDetails);
  return {
    message: "Visitor details updated successfully",
    data: result,
  };
};

async function deleteVisitor(req, res) {
  const visitorId = req.params;

  if (!visitorId) {
    throw new ValidationException("visitorId is required");
  }

  const result = await deleteVisitorManagement(visitorId);
  if (result.affectedRows === 0) {
    throw new NotFoundException(
      `Visitor with visitorId ${visitorId} not found`
    );
  }
  return {
    message: `Visitor with visitorId ${visitorId} has been deleted successfully`,
  };
}

const getVisitorByContact = async (req, res) => {
  const  contactNumber  = req.params;

  if (!contactNumber) {
    throw new ValidationException("Contact number is required");
  }

  const visitor = await getVisitorDetailsByContact(contactNumber);

  if (!visitor || visitor.length === 0) {
    throw new NotFoundException("No visitor found with this contact number");
  }

  return visitor;
};

module.exports = {
  createVisitorDetails,
  getVisitorDetailslist,
  updateVisitorsDetails,
  deleteVisitor,
  getVisitorByContact,
};
