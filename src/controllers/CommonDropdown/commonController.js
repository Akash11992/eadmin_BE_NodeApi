const {
  getCitiesDropdown,
  getCountriesDropdown,
  getStatesDropdown,
  getDestination,
  getPagesDropdowns,
  getAllDesignations,
  getEmployeeName,
  getEmployeeId,
  getDepartmentData,
  getPincode,
  insertPincode,
  getCompanyDetails,
  getvendorCompanyDetails,
  getEmployeeListDropdownCreatedBy,
  getUserDetailWithRmId,
  editPincode,
  deletePincodeModel,
} = require("../../models/CommonDropdown/commonModels");
const NotFoundException = require("../../../exceptions/notFoundException");
const ValidationException = require("../../../exceptions/validationException");
const getCountriesList = async (req, res) => {
  const countries = await getCountriesDropdown();
  if (countries.length === 0) {
    throw new NotFoundException("No countries found");
  }
  return countries;
};

const getStatesList = async (req, res) => {
  const countryId = req.params;
  if (!countryId) {
    throw new ValidationException("countryId is required");
  }
  const states = await getStatesDropdown(countryId);
  if (states.length === 0) {
    throw new NotFoundException("No states found for this country");
  }
  return states;

};

const getCitiesList = async (req, res) => {
  const { countryId, stateId } = req.body;

  if (!countryId) throw new ValidationException("countryId is required");
  if (!stateId) throw new ValidationException("stateId is required");

  const cities = await getCitiesDropdown(countryId, stateId);
  if (cities.length === 0) {
    throw new NotFoundException("No cities found for this country and state");
  }

  return cities;
};



async function getPagesDropdownsDetails(req, res) {
  const name = req.body;
  const pages = await getPagesDropdowns(name);
  if (pages.length === 0) {
    throw new NotFoundException("No data found");
  }
  return pages;
}

const getAllDesignationslist = async (req, res) => {
  const description = await getAllDesignations();
  if (description.length === 0) {
    throw new NotFoundException("No descriptions found");
  }
  return description;
};
const getDestinationList = async (req, res) => {
  const Pincode = req.params;
  if (!Pincode) {
    throw new ValidationException("Pincode is required");
  }
  const destination = await getDestination(Pincode);

  if (destination.length === 0) {
    throw new NotFoundException(
      "No destination found for this Pincode"
    );
  }
  return destination;
};
const getEmployeeNameList = async (req, res) => {
  const user_id = req.params;
  if (!user_id) {
    throw new ValidationException("user_id is required");
  }
  const name = await getEmployeeName(user_id);
  if (name.length === 0) {
    throw new NotFoundException(
      "No name found for this user_id"
    );
  }
  return name;

};
const getEmployeeIdList = async (req, res) => {
  const full_name = req.params || null;
  const Id = await getEmployeeId(full_name);
  if (!Id || Id.length === 0) {
    throw new NotFoundException(
      "No Id found for this name"
    );
  }
  return Id;

};
const getEmployeeListCreatedBy = async (req, res) => {
  const userDetails = req.user;
  const created_by = userDetails.created_by || userDetails.user_id;
  const Id = await getEmployeeListDropdownCreatedBy(created_by);
  if (Id.length === 0) {
    throw new NotFoundException(
      "No Id found for this created_by"
    );
  }
  return Id;
};

const getDepartmentDataList = async (req, res) => {
    const { deptCode, busineesId } = req.body; 
    const departments = await getDepartmentData(deptCode, busineesId);
    if (departments.length === 0) {
      throw new NotFoundException(
        "No departments found "
      );
    }
    return departments;
};

const getPincodeList = async (req, res) => {
  const pincodes = await getPincode();
  if (pincodes.length === 0) {
    throw new NotFoundException("No pincodes found");
  }
  return pincodes;
};

const addPincode = async (req, res) => {
  const { Pincode, Area, Description, State_Description, CD, Product, Type } = req.body;
  const userDetails = req.user;
  const create_by = userDetails.user_id;

  // Validate required fields
  if (!Pincode || !Description || !State_Description || !create_by) {
    throw new ValidationException("All fields are required");
  }

  const result = await insertPincode({
    Pincode,
    Area,
    Description,
    State_Description,
    CD,
    Product,
    Type,
    create_by,
  });

  if (result[0][0].result === "Pincode Already exits") {
    throw new ValidationException("Pincode already exists");
  }

  return {
    success: true,
    message: "Pincode added successfully",
    data: result,
  };
};

const updatePincode = async (req, res) => {
  const {
    pincodeId,
    Pincode,
    Area,
    Description,
    State_Description,
    CD,
    Product,
    Type,
  } = req.body;

  const userDetails = req.user;
  const update_by = userDetails.user_id;

  if (!pincodeId || !Pincode || !Description || !State_Description) {
    throw new ValidationException("All fields are required");
  }

  const result = await editPincode({
    pincodeId,
    Pincode,
    Area,
    Description,
    State_Description,
    CD,
    Product,
    Type,
    update_by,
    userDetails,
  });

  if (result[0][0].result === "Details Already exist") {
    throw new ValidationException(result[0][0].result);
  }

  return {
    success: true,
    message: result[0][0].result,
  };
};

const deletePincodeController = async (req, res) => {
  const { Pincode } = req.body;
  const userDetails = req.user;
  const delete_by = userDetails.user_id;

  if (!Pincode || !delete_by) {
    throw new ValidationException("Pincode and user information are required");
  }

  const result = await deletePincodeModel({
    Pincode,
    delete_by,
  });

  if (result[0]?.message === "Pincode not found") {
    throw new NotFoundException(result[0].message);
  }

  return {
    success: true,
    message: result[0]?.message,
  };
};

const getCompanyDetailsList = async (req, res) => {
  const companies = await getCompanyDetails();
  if (companies.length === 0) {
    throw new NotFoundException("No company details found");
  }
  return companies;
};

const getVendorCompanyDetails = async (req, res) => {
  const companies = await getvendorCompanyDetails(req);
  if (companies.length === 0) {
    throw new NotFoundException("No vendor company details found");
  }
  return companies;
};

const getUserDetailWithRmIds = async (req, res) => {
  const result = await getUserDetailWithRmId(req);
  if (result.length === 0) {
    throw new NotFoundException("No RM details found");
  }
  return result;
};

module.exports = {
  getCountriesList,
  getStatesList,
  getCitiesList,
  getPagesDropdownsDetails,
  getAllDesignationslist,
  getDestinationList,
  getEmployeeNameList,
  getEmployeeIdList,
  getDepartmentDataList, // Export the new function here
  getPincodeList,
  addPincode,
  updatePincode,
  deletePincodeController,
  getCompanyDetailsList,
  getVendorCompanyDetails,
  getEmployeeListCreatedBy,
  getUserDetailWithRmIds,
};
