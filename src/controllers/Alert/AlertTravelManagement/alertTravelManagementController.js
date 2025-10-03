const ValidationException = require("../../../../exceptions/validationException");
const { verifyJwt } = require("../../../../utils/JwtAuth");
const travelManagementModel = require("../../../models/Alert/AlertTravelManagement/alertTravelManagementModel");

const insertTravelManagement = async (req, res) => {
  const { company, vendor, to } = req.body;
  const userDetails = await verifyJwt(req);

  if (!company || !vendor?.length || !to) {
    throw new ValidationException("Please fill Mandatory fields");
  }

  const insertTravelAlert =
    await travelManagementModel.insertTravelManagement(req.body, userDetails);
  return {
    insertTravelAlert,
    success: true,
    error: false,
  };

};

const getDetails = async (req, res) => {
  const payload = req.body || null;
  const data = await travelManagementModel.getDetails(payload);
  return {
    data: data,
    success: true,
    error: false,
    message: "Details Fetch Successfully",
  };

};
const deleteDetails = async (req, res) => {
  const id = req.params;
  const userDetails = await verifyJwt(req);
  const data = await travelManagementModel.deleteDetails(id.id, userDetails);
  return {
    data: data,
    success: true,
    error: false,
    message: "Deleted Successfully",
  };

};
const getDropdown = async (req, res) => {
  const payload = req.body || null;
  const data = await travelManagementModel.getDropdown(payload);
  return {
    data: data,
    success: true,
    error: false,
    message: "Details Fetch Successfully",
  };
};
module.exports = { insertTravelManagement, getDetails, deleteDetails, getDropdown }