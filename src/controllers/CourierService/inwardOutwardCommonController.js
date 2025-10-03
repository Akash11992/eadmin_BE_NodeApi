const NotFoundException = require("../../../exceptions/notFoundException");
const ValidationException = require("../../../exceptions/validationException");
const { getShipperDropdown, getVendorCompanyDropdown, getDepartmentDropdown, getDestinationDropdown, getReceiverDropdown, getReasonDropdown } = require("../../models/CourierService/inwardOutwardCommonModel");

const getShipperDropdownList = async (req, res) => {
  const inward = await getShipperDropdown();
  if (inward.length === 0) {
    throw new NotFoundException(
      'No Shipper found'
    );
  }
  return inward;

}

const getVendorDropdownList = async (req, res) => {
  const inward = await getVendorCompanyDropdown();
  if (inward.length === 0) {
    throw new NotFoundException(
      'No Vendor found'
    );
  }
  return inward;
}


const getDepartmentDropdownList = async (req, res) => {
  console.log(req.body)
  const userId = req.body.userId;
  const designation_id = req.body.designation_id;
  if (!userId) {
    return ValidationException("userId is required");
  }
  const departments = await getDepartmentDropdown(userId, designation_id);
  if (departments.length === 0) {
    throw new NotFoundException(
      "No cities found for this country and state"
    );

  }
  return departments;

};
const getDestinationList = async (req, res) => {
  const Pincode = req.params;
  if (!Pincode) {
    return ValidationException("Pincode is required");
  }
  const destination = await getDestinationDropdown(Pincode);
  if (destination.length === 0) {
    throw new NotFoundException(
      "No destination found for this Pincode"
    );

  }
  return destination;

};

const getReceiverDropdownList = async (req, res) => {
  const receiver = await getReceiverDropdown();
  if (receiver.length === 0) {
    return NotFoundException("No Receiver found");
  }
  return receiver;
}

const getReasonDropdownList = async (req, res) => {
  const reason = await getReasonDropdown();
  if (reason.length === 0) {
    return NotFoundException("No reason found");
  }
  return reason;
}

module.exports = { getShipperDropdownList, getReasonDropdownList, getReceiverDropdownList, getVendorDropdownList, getDepartmentDropdownList, getDestinationList }