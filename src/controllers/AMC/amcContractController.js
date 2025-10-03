const ValidationException = require("../../../exceptions/validationException");
const amcContractModel = require("../../models/AMC/amcContractModel");

const insertUpdateContract = async (req, res) => {
  const payload = req.body;
  const { vendor, serviceType } = payload;
  if (vendor == null || serviceType == null ) {
    throw new ValidationException("Please fill all the fields");

  }
  const userDetails = req.user;
  const result = await amcContractModel.insertUpdateContract(
    payload,
    userDetails
  );

  return {
    data: result,
    message: "Record Added Successfully!",
    error: false,
  };
};

const getContractDetails = async (req, res) => {
  const payload = req.body;
  const userDetails = req.user;
  const result = await amcContractModel.getContractDetails(
    payload,
    userDetails
  );
  for (let i = 0; i < result.length; i++) {
    result[i].Document_URL = result[i].Document
      ? `${process.env.PROTOCOL}://${req.get("host")}/attachments/${
          result[i].Document
        }`
      : null;
  }
  return {
    data: result,
    message: "Record Get Successfully!",
    success: true,
  };
};

const deleteContract = async (req, res) => {
  const payload = req.params;
  const userDetails = req.user;
  const result = await amcContractModel.deleteContract(payload, userDetails);
  return {
    data: result,
    message: "Record Deleted successfully",
    success: true,
  };
};
module.exports = { insertUpdateContract, deleteContract, getContractDetails };
