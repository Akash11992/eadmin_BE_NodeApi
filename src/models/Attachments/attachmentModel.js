const database = require("../BaseModel")

const insertAttachment = async (payload, file1, userDetails) => {
  const { referenceName, referenceKey, referenceSubName } = payload;
  const { user_id, companyId } = userDetails;
  const path = `/attachments/${file1.filename}`;
  return database.query(
    "CALL ambit_insert_attachment_details(?, ?, ?, ?, ?,?,?,?)",
    [
      companyId,
      file1.mimetype,
      file1.filename,
      referenceName,
      user_id,
      referenceKey,
      path,
      referenceSubName
    ]
  );

};

const getAttachment = async (payload, userDetails,) => {
  const { referenceName, referenceKey, referenceSubName } = payload;
  const { user_id, companyId } = userDetails;
  return database.queryOne(
    "CALL ambit_get_attachment_details(?, ?, ?, ?,?)",
    [companyId, user_id, referenceName, referenceKey, referenceSubName]
  );
};
const updateAttachment = async (payload, file1, userDetails) => {
  const { referenceName, referenceKey, referenceSubName } = payload;
  const { user_id } = userDetails;
  const path = `/attachments/${file1.filename}`;
  return database.query(
    "CALL ambit_update_attachment_details(?, ?, ?, ?, ?, ?)",
    [
      referenceName,
      referenceSubName,
      referenceKey,
      file1.filename,
      path,
      user_id,
    ]
  );

};

module.exports = { insertAttachment, getAttachment, updateAttachment };
