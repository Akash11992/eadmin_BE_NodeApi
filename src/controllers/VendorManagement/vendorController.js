const vendorModels = require("../../models/VendorManagement/vendorModels");
const NotFoundException = require("../../../exceptions/notFoundException");
const ValidationException = require("../../../exceptions/validationException");

exports.getCategoryDropdown = async (req, res, next) => {
  const Categorydropdown = await vendorModels.getCategoryDropdown(req);

  if (!Categorydropdown || Categorydropdown.length === 0) {
    throw new NotFoundException("No data found");
  }

  return {
    StatusCode: 200,
    message: "Category lists found..",
    data: Categorydropdown[0],
  };
};

exports.VendorDetailsLists = async (req, res, next) => {
  const vendordetailslist = await vendorModels.getVendorlists(req);

  if (!vendordetailslist || vendordetailslist.length === 0) {
    throw new NotFoundException("No Vendor Detail Found ...");
  }

  return {
    StatusCode: 200,
    message: "Vendor Lists Found..",
    data: vendordetailslist[0],
  };
};

exports.createVendorDetails = async (req, res, next) => {
  const vendorData = req.body;
  const result = await vendorModels.createVendorDetails(req, vendorData);
  return {
    statusCode: 200,
    message: "Vendor details created successfully.",
    success: true,
    data: result,
  };
};

exports.getVendorById = async (req, res, next) => {
  const result = await vendorModels.getVendorById(req);

  if (!result) {
    throw new NotFoundException("Vendor not found.");
  }

  return {
    statusCode: 200,
    message: "Vendor details retrieved successfully.",
    success: true,
    data: result,
  };
};

exports.updateVendorDetails = async (req, res) => {
  const {
    vendor_id,
    supplier_code,
    account_code,
    account_type,
    category_id,
    sub_category_id,
    description,
    first_name,
    last_name,
    status,
    preferred_vendor,
    addr_line,
    city,
    state,
    postal_code,
    country,
    phone_no,
    mobile_no,
    email_id,
    bank_name,
    bank_branch,
    bank_sort_code,
    bank_ac_name,
    bank_ac_no,
    tax_id,
    response_id,
    ccEmails
  } = req.body;
  const result = await vendorModels.updateVendorDetails(req, {
    vendor_id,
    supplier_code,
    account_code,
    account_type,
    category_id,
    sub_category_id,
    description,
    first_name,
    last_name,
    status,
    preferred_vendor,
    addr_line,
    city,
    state,
    postal_code,
    country,
    phone_no,
    mobile_no,
    email_id,
    bank_name,
    bank_branch,
    bank_sort_code,
    bank_ac_name,
    bank_ac_no,
    tax_id,
    response_id,
    ccEmails
  });
console.log(result,"res")
  if (result.affectedRows === 1) {
    return {
      message: "Vendor details updated successfully.",
      data: result,
    };
  } else {
    throw new ValidationException(
      "Failed to update vendor details. No rows were affected."
    );
  }
};

exports.deleteVendorDetails = async (req, res, next) => {
  const result = await vendorModels.deleteVendorDetails(req);

  if (!result) {
    throw new NotFoundException(
      "Failed to delete vendor details. Please try again."
    );
  }

  return {
    statusCode: 200,
    message: "Vendor details deleted successfully.",
    data: result,
  };
};
