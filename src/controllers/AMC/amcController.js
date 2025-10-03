const ValidationException = require("../../../exceptions/validationException");
const amcModel = require("../../models/AMC/amcModel");

const getDropdown = async (req, res) => {
  const payload = req.params;
  const result = await amcModel.getDropdown(payload);
  return {
    data: result,
    message: "Data get successfully",
    success: true,
  };
};

const insertUpdateMumAdmin = async (req, res) => {
  const payload = req.body;
  const {
    vendor,
    equip_details,
    entity,
    type,
    service_sch,
    budget_details,
    location,
  } = payload;
  console.log(payload, "v");
  if (
    vendor == null ||
    equip_details == null ||
    entity == null ||
    type == null ||
    service_sch == null ||
    location == null
  ) {
    throw new ValidationException("Please fill all the fields");
  }

  if (
    !Array.isArray(budget_details) ||
    budget_details.length === 0 ||
    budget_details.some(
      (item) =>
        !item.budgetedAmount ||
        !item.actualAmount ||
        item.financialYear == null ||
        !item.startDate ||
        !item.endDate ||
        !item.status ||
        !item.gst ||
        !item.totalAmount ||
        !item.poNumber
    )
  ) {
    throw new ValidationException("Please fill all mandatory fields");
  }
  const userDetails = req.user;
  const result = await amcModel.insertUpdateMumAdmin(payload, userDetails);
  return {
    data: result,
    message: "Record Added successfully",
    success: true,
  };
};

const getmumAdminDetails = async (req, res) => {
  const payload = req.body;
  const result = await amcModel.getmumAdminDetails(payload);
  console.log(result, "result");
  result.forEach((item) => {
    if (Array.isArray(item.BudgetDetails)) {
      item.BudgetDetails.forEach((budget) => {
        budget.file = budget.file
          ? `${process.env.PROTOCOL}://${req.get("host")}${budget.file}`
          : null;
      });
    }
  });

  return {
    data: result,
    message: "Details get successfully",
    success: true,
  };
};
const deleteMumAdmin = async (req, res) => {
  const payload = req.params;
  const userDetails = req.user;
  const result = await amcModel.deleteMumAdmin(payload, userDetails);
  return {
    data: result,
    message: "Record Deleted successfully",
    success: true,
  };
};
module.exports = {
  getDropdown,
  insertUpdateMumAdmin,
  getmumAdminDetails,
  deleteMumAdmin,
};
