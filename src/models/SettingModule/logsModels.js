const database = require("../BaseModel");
const createActivityLog = async (req, activityLogData) => {
  const userDetails = req.user;
  const { activity, description, module_name, page_name } = activityLogData;
  return database.query("CALL sp_create_activity_log(?, ?, ?, ?, ?)", [
    activity,
    description,
    module_name,
    page_name,
    userDetails.user_id,
  ]);
};

const getActivityLogs = async (req) => {
  const userDetails = req.user;
  return database.queryOne("CALL sp_get_activity_logs_by_created_by(?,?,?)", [
    userDetails.user_id,
    req.body.startdate || null,
    req.body.enddate || null,
  ]);
};

module.exports = { createActivityLog, getActivityLogs };
