const ValidationException = require("../../../exceptions/validationException");
const company = require("../../models/SettingModule/company");

const create = async function (req, res) {
  const companyDetail = new company(req.body);
  if (req.body.constructor === Object && Object.keys(req.body).length === 0) {
    throw new ValidationException("Please provide all required fields");
  }
  const result = await company.CompanyRegistration(companyDetail);
  console.log(result,"result")
  if (result && result.length > 0) {
    return {
      error: false,
      success: true,
      message: "Successfully added company details",
    };
  } else {
    return {
      error: false,
      success: true,
      message: "Company added successfully, but no further details found.",
    };
  }
};

module.exports = {create};
