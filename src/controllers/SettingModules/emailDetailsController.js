const EmailScheduler = require("../../models/SettingModule/emailDetailsModel");

 const getEmailSchedulerData = async (req, res) => {
  const { startdate, enddate, module, subModule, staus } = req.body;
  const data = await EmailScheduler.getEmailSchedulerData(
    startdate,
    enddate,
    module,
    subModule,
    staus
  );
  return {
    success: true,
    message: "Data retrieved successfully",
    data: data,
  };
};

 const getEmailStatus = async (req, res) => {
  const data = await EmailScheduler.getEmailStatus();
  return {
    success: true,
    message: "Email statuses retrieved successfully",
    data: data,
  };
};

module.exports = {
  getEmailSchedulerData,
  getEmailStatus,
};