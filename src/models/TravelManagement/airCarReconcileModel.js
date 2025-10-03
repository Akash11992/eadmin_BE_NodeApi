const database = require("../BaseModel")
const bulkInsertData = async (finalData, payload, userDetails, file) => {
  const { user_id, companyId } = userDetails;
  const { type, vendor, fromDate, endDate, id } = payload;
  const serializedFinalData = JSON.stringify(finalData);
  const formattedFromDate = new Date(fromDate);
  const formattedEndDate = new Date(endDate);

  return database.queryOne(
    "CALL ambit_travel_insert_reconcile(?,?,?,?,?,?,?,?,?)",
    [
      companyId,
      user_id,
      type,
      vendor,
      formattedFromDate,
      formattedEndDate,
      file.filename,
      serializedFinalData,
      id,
    ]
  );
};

const getFileDetails = async (req) => {
  const payload = req.body;
  return database.queryOne("CALL ambit_get_travel_reconcile(?)", [
    payload.id,
  ]);
};
const deleteFileDetails = async (payload, userDetails) => {
  return database.queryOne(
    "CALL ambit_travel_delete_reconcile(?,?)",
    [payload.id, userDetails.user_id]
  );

};
const getReconcileRecords = async (payload) => {
  const { type, vendor, fromDate, endDate, reportType } = payload;
  const formattedFromDate = new Date(fromDate);
  const formattedEndDate = new Date(endDate);
  return database.queryOne(
    "CALL ambit_travel_reconcile_match_records(?,?,?,?,?)",
    [type, vendor, formattedFromDate, formattedEndDate, reportType]
  );

};
module.exports = {
  bulkInsertData,
  getFileDetails,
  deleteFileDetails,
  getReconcileRecords,
};
