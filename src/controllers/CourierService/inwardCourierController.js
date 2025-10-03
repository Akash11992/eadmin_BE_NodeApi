const NotFoundException = require("../../../exceptions/notFoundException");
const ValidationException = require("../../../exceptions/validationException");
const { getInwardCourier, getDepartment, getLocation, insertInwardCourierService, 
  courierCompanyName, updateInwardCouriers, updateInwardCourierServices, 
  deleteInwardCouriers} = require("../../models/CourierService/inwardCourierModel");


const insertInwardCourier = async (req, res) => {
  const courierData = req.body;
  const userDetails = req.user;
  const result = await insertInwardCourierService(courierData, userDetails);
  const result2 = {
    message: 'Courier data inserted successfully!',
    data: result
  }
  return result2
};
const getInwardCourierList = async (req, res) => {
  const userDetails = req.user;

  const { uniqueNo, pincode, department, couriertype, startdate, enddate, status } = req.body || {};
  const inward = await getInwardCourier({ uniqueNo, pincode, department, couriertype, startdate, enddate, status }, userDetails);

  if (!inward || inward.length === 0) {
    throw new NotFoundException(
      "No inward courier found"
    );
  }
  return inward;

};

const getDepartmentList = async (req, res) => {
  const department = await getDepartment();
  if (!department || department.length === 0) {
    throw new NotFoundException(
      "No departments found"
    );
  }
  return department;

};

const getLocationList = async (req, res) => {
  const location = await getLocation();
  if (!location || location.length === 0) {
    throw new NotFoundException(
      "No locations found"
    );
  }
};
async function deleteInwardCourier(req, res) {
  const userDetails = req.user;
  const referenceNo = req.params;
  if (!referenceNo) {
    throw new ValidationException("Reference number is required")
  }
  await deleteInwardCouriers(referenceNo, userDetails.user_id);
  const result = {
    message: `Courier with reference no ${referenceNo} has been deactivated by user ID ${userDetails.user_id}`

  }
  return result

}

async function updateInwardCourier(req, res) {
  const referenceNo = req.params;
  if (!referenceNo) {
    throw new ValidationException("Reference number is required")
  }
  await updateInwardCouriers(referenceNo);
  const result = { message: `Courier with reference no ${referenceNo} has been updated` }
  return result
}

async function getCompanyName(req, res) {
  const data = courierCompanyName();
  return data;

}

const updateInwardCourierService = async (req, res) => {
    const userDetails = req.user;
    const payload = req.body;
    const result = await updateInwardCourierServices(
      payload,
      userDetails
    );
    return {
      success: true,
      message: "Courier updated successfully",
      data: result,
    };
}
module.exports = { getInwardCourierList,updateInwardCourierService, getDepartmentList,updateInwardCourier, getLocationList, insertInwardCourier, deleteInwardCourier,getCompanyName };