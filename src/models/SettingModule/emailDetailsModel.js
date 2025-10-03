const database = require("../BaseModel");

const getEmailSchedulerData = async (
  startdate,
  enddate,
  module,
  subModule,
  staus
) => {
  const query = `CALL sp_get_email_scheduler_data(?, ? ,?, ?, ?)`;
  return database.queryOne(query, [
    startdate,
    enddate,
    module,
    subModule,
    staus,
  ]);
};

// New method for `sp_get_email_status`
const getEmailStatus = async () => {
  const query = `CALL sp_get_email_status()`;
  return database.queryOne(query);
};

module.exports = {
  getEmailSchedulerData,
  getEmailStatus,
};
