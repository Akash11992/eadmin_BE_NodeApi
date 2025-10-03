const ValidationException = require("../../../exceptions/validationException");
const amcLicenseModel = require("../../models/AMC/amcLicenseModel");

const insertUpdateLicense = async (req, res) => {
  const payload = req.body;
  const {
    nameOfEstablishment,
    type,
    licenseNo,
    regionWard,
    period,
    serviceVendor,
    Company,
  } = payload;
  if (
    nameOfEstablishment == null ||
    type == null ||
    licenseNo == null ||
    regionWard == null ||
    period == null ||
    Company == null
  ) {
    throw new ValidationException("Please fill all the fields");
  }
  const userDetails = req.user;
  const result = await amcLicenseModel.insertUpdateLicense(
    payload,
    userDetails
  );

  return {
    data: result,
    message: "Record Added Successfully!",
    error: false,
  };
};

const getLicenseDetails = async (req, res) => {
  const payload = req.body;
  const userDetails = req.user;
  const result = await amcLicenseModel.getLicenseDetails(payload, userDetails);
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

const deleteLicense = async (req, res) => {
  const payload = req.params;
  const userDetails = req.user;
  const result = await amcLicenseModel.deleteLicense(payload, userDetails);
  return {
    data: result,
    message: "Record Deleted successfully",
    success: true,
  };
};

module.exports = { insertUpdateLicense, getLicenseDetails, deleteLicense };
