const NotFoundException = require("../../../exceptions/notFoundException");
const ValidationException = require("../../../exceptions/validationException");
const {
  getMissingAWBRecords,
  getOutwardCourier,
  updateAccountCode,
  AddAccCode,
  deleteAccountCodeModel,
  updateOutwardCourier,
  getCompanyNameByAccountNo,
  deleteOutwardCouriers,
  insertOutwardCouriers,
  insertInsertRequestOutwardCouriers,
  getAccountNoDropdowns,
} = require("../../models/CourierService/OutwardCourierModel");

const getOutwardCourierList = async (req, res) => {
  const {
    uniqueNo,
    courieracccode,
    status,
    personalorofficial,
    startdate,
    enddate,
  } = req.body;
  const userDetails = req.user;
  const outward = await getOutwardCourier(
    {
      uniqueNo,
      courieracccode,
      status,
      personalorofficial,
      startdate,
      enddate,
    },
    userDetails
  );
  if (!outward || outward.length === 0) {
    throw new NotFoundException("No outward found");
  }
  return outward;
};

const fetchMissingAWBRecords = async (req, res) => {
  const { daysInterval } = req.query; // Expecting daysInterval as a query parameter
  if (!daysInterval || isNaN(daysInterval)) {
    return {
      success: false,
      message: "Invalid or missing daysInterval parameter",
    };
  }
  const records = await getMissingAWBRecords(Number(daysInterval));
  const result = {
    success: true,
    message: "Records fetched successfully",
    data: records,
  };
  return result;
};

const insertOutwardCourier = async (req, res) => {
  const courierData = req.body;
  const userDetails = req.user;
  const result = await insertOutwardCouriers(courierData, userDetails);

  return {
    message: "Courier data inserted successfully!",
    data: result[0].result,
  };
};

const insertAccCode = async (req, res) => {
  const accCodeData = req.body;
  console.log(accCodeData)
  const result = await AddAccCode(accCodeData);
  if (result[0][0].result === "Account Code Already exits") {
    return {
      message: result[0][0].result,
      statusCode: 500,
      // data: result,
    };
  } else {
    return {
      message: result[0][0].result,
      statusCode: 200,
    };
  }
};

const updateAccCodeNumber = async (req, res) => {
  const accCodeData = req.body;
  const result = await updateAccountCode(accCodeData, req);

  return {
    message: "Account code updated successfully",
    statusCode: 200,
    data: result,
  };
};

const deleteAccCode = async (req, res) => {
  const { AccountNo } = req.body;
  if (!AccountNo) {
    return {
      message: "Account code is required to delete the record",
      statusCode: 400,
    };
  }
  const userDetails = req.user;
  const result = await deleteAccountCodeModel({
    AccountNo,
    userDetails,
  });
  const result2 = {
    message: "Account code deleted successfully",
    statusCode: 200,
    data: result,
  };
  return result2;
};

const insertInsertRequestOutwardCourier = async (req, res) => {
  const outwardCourierData = req.body;
  const userDetails = await req.user;
  const data = await insertInsertRequestOutwardCouriers(
    outwardCourierData,
    userDetails
  );
  return {
    message: "Outward courier data inserted successfully",
    data: data,
  };
};
const updateOutwardCourierController = async (req, res) => {
  const userDetails = req.user;
  const payload = req.body;
  const update_outward = await updateOutwardCourier(payload, userDetails);
  return { message: "Outward courier updated successfully", update_outward };
};

const getAccountNoDropdown = async (req, res) => {
  const accountNos = await getAccountNoDropdowns();
  return { success: true, data: accountNos };
};

const getCompanyNames = async (req, res) => {
  const { accountNo } = req.params;
  if (!accountNo) {
    throw new ValidationException("Account number is required");
  }
  const companyNames = await getCompanyNameByAccountNo(accountNo);
  const result = {
    success: true,
    data: companyNames,
  };
  return result;
};
const deleteOutwardCourier = async (req, res) => {
  const userDetails = req.user;
  const referenceNo = req.params;

  if (!referenceNo) {
    throw new ValidationException("Reference number is required");
  }
  await deleteOutwardCouriers(referenceNo, userDetails.user_id);
  return {
    message: `Courier with reference number ${referenceNo} has been deactivated`,
  };
};
module.exports = {
  getOutwardCourierList,
  fetchMissingAWBRecords,
  insertOutwardCourier,
  insertAccCode,
  updateAccCodeNumber,
  deleteAccCode,
  insertInsertRequestOutwardCourier,
  updateOutwardCourierController,
  getCompanyNames,
  getAccountNoDropdown,
  deleteOutwardCourier,
};
