const ValidationException = require("../../../exceptions/validationException");
const { verifyJwt } = require("../../../utils/JwtAuth");
const officeLeaseModel = require("../../models/AMC/officeLeaseModel");

const insertUpdateLease = async (req, res) => {
  const payload = req.body;
  const {
    nameOfProp,
    address,
    propType,
    entity,
    toaStartDate,
    toaEndDate,
    lipStartDate,
    lipEndDate,
    responsibility,
  } = payload;

  if (
    nameOfProp == null ||
    address == null ||
    propType == null ||
    entity == null ||
    toaStartDate == null ||
    toaEndDate == null ||
    lipStartDate == null ||
    lipEndDate == null ||
    responsibility == null
  ) {
    throw new ValidationException("Please fill all the fields");
  }
  const userDetails = req.user;

  const result = await officeLeaseModel.insertUpdateLease(payload, userDetails);
  console.log(result,"result")
  return {
    data: result,
    message: result[0]?.result || "Lease Added Successfully",
    success: true,
  };
};

const getLeaseDetails = async (req, res) => {
  const payload = req.body;
  const userDetails = req.user;
  const result = await officeLeaseModel.getLeaseDetails(payload, userDetails);
  for (let i = 0; i < result.length; i++) {
    result[i].Document_URL = result[i].Document
      ? `${process.env.PROTOCOL}://${req.get("host")}/attachments/${
          result[i].Document
        }`
      : null;
  }
  return {
    data: result,
    success: true,
    message: "Record Fetch Successfully",
  };
};

const deleteLease = async (req, res) => {
  const payload = req.params;
  const userDetails = req.user;
  const result = await officeLeaseModel.deletelease(payload, userDetails);
  res.status(200).json({
    data: result,
    message: "Record Deleted successfully",
    success: true,
  });
};
module.exports = {
  insertUpdateLease,
  getLeaseDetails,
  deleteLease,
};
