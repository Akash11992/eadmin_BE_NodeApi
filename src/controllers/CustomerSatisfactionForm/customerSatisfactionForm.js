const CustomerSatisfactionForm = require("../../models/CustomerSatisfactionForm/customerSatisfactionForm");
const NotFoundException = require("../../../exceptions/notFoundException");
const ValidationException = require("../../../exceptions/validationException");

const insertForm = async (req, res) => {
  const formDetails = req.body;

  if (!formDetails || Object.keys(formDetails).length === 0) {
    throw new ValidationException("Form details are required");
  }

  const result = await CustomerSatisfactionForm.insertForm(req, formDetails);

  return {
    statusCode: 200,
    message: "Form created successfully",
    data: result,
  };
};

const updateForm = async (req, res) => {
  const formDetails = req.body;

  if (!formDetails || Object.keys(formDetails).length === 0) {
    throw new ValidationException("Form details are required for update");
  }

  const result = await CustomerSatisfactionForm.updateForm(req, formDetails);

  return {
    statusCode: 200,
    message: "Form updated successfully",
    data: result,
  };
};


const softDeleteForm = async (req, res) => {
  const { formID } = req.body;

  if (!formID) {
    throw new ValidationException("formID is required");
  }

  const result = await CustomerSatisfactionForm.softDeleteForm(req, formID);

  return {
    statusCode: 200,
    message: "Form deleted successfully",
    data: result,
  };
};


// Controller to handle form retrieval
const getForm = async (req, res) => {
  const userDetails = req.user;
  const { formID } = req.body;

  const result = await CustomerSatisfactionForm.getForm(
    formID,
    userDetails.companyId
  );
  if (result.length === 0) {
    throw new NotFoundException("No forms found");
  }

  return {
    statusCode: 200,
    data: result,
  };
};

const getFormByFormId = async (req, res) => {
  const { formID, companyId } = req.params;

  if (!formID) {
    throw new ValidationException("formID is required");
  }

  const result = await CustomerSatisfactionForm.getForm(
    formID || null,
    companyId || null
  );

  if (result.length === 0) {
    throw new NotFoundException("No forms found");
  }

  return {
    statusCode: 200,
    data: result,
  };
};

const insertFormData = async (req, res) => {
  const formDetails = req.body;

  if (!formDetails || Object.keys(formDetails).length === 0) {
    throw new ValidationException("Form data is required");
  }

  const result = await CustomerSatisfactionForm.insertFormData(formDetails);

  // Check for custom duplicate message from model (if model throws it back)
  if (
    result &&
    typeof result === "string" &&
    result.includes("Duplicate record: emailId and formID already exist")
  ) {
    throw new ValidationException("EmailId and FormID already exist.");
  }
  return {
    statusCode: 201,
    message: "Form data created successfully",
    data: result,
  };
};


const getFormData = async (req, res) => {
  const { formID } = req.params;

  if (!formID) {
    throw new ValidationException("formID is required");
  }

  const result = await CustomerSatisfactionForm.getFormData(formID);

  if (result.length === 0) {
    throw new NotFoundException("No form data found");
  }

  return {
    statusCode: 200,
    message: "Form data retrieved successfully",
    data: result,
  };
};
// ===================================================================


const insert_update_category_details = async (req, res) => {
  const userDetails = req.user;
console.log(userDetails,"userDetails")
  const result = await CustomerSatisfactionForm.insert_update_category(req, userDetails);

  if (!result || result.length === 0) {
    throw new NotFoundException("No form data found");
  }
  return {
    statusCode: 200,
    message: result[0][0].result,
    success: true,
    error: false,
  };
};

const delete_category_details = async (req, res) => {
  const userDetails = req.user;
console.log(userDetails)
  if (!userDetails || !userDetails.user_id) {
    throw new ValidationException("User details are missing or invalid");
  }

  const result = await CustomerSatisfactionForm.delete_category(req);

  if (!result || result.length === 0 || !result[0] || result[0].length === 0) {
    throw new NotFoundException("No form data found");
  }
  return {
    statusCode: 200,
    message: result[0][0].result,
    success: true,
    error: false,
  };
};
// ====================================

const get_category_details = async (req, res) => {
  const userDetails = req.user
  const result = await CustomerSatisfactionForm.get_by_id_category_id(req, userDetails);

  if (!result || result.length === 0) {
    throw new NotFoundException("No form data found");
  }
  return {
    statusCode: 200,
    message: "Details retrieved successfully",
    data: result[0],
  };
};


module.exports = {
  insertForm,
  updateForm,
  softDeleteForm,
  getForm,
  insertFormData,
  getFormData,
  getFormByFormId,
  insert_update_category_details,
  get_category_details,
  delete_category_details
};