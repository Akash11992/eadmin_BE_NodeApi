const ValidationException = require("../../../exceptions/validationException");
const {
  createActivityLog,
  getActivityLogs,
} = require("../../models/SettingModule/logsModels");

const addActivityLog = async (req, res) => {
  const { activity, description, module_name, page_name } = req.body;
  if (!activity || !description || !module_name || !page_name) {
    throw new ValidationException("All fields are required.");
  }
  const result = await createActivityLog(req, {
    activity,
    description,
    module_name,
    page_name,
  });
  return {
    message: "Activity log created successfully.",
    StatusCode: 200,
    data: result,
  };
};

const getActivityLogsList = async (req, res) => {
  const result = await getActivityLogs(req);
  return {
    message: "Get Activity log successfully.",
    StatusCode: 200,
    data: result,
  };
};

module.exports = { addActivityLog, getActivityLogsList };
