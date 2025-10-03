const NotFoundException = require("../../../exceptions/notFoundException");
const database = require("../BaseModel")

const getAllEmailScheduleForMailSending = async (email_status_id) => {
  if (!email_status_id) {
    throw new NotFoundException(
      "Invalid email_status_id"
    );
  }
  return database.query(
    "CALL sp_getAllSchedulerDetailsByCid_forSendingEmail(?)",
    [email_status_id]
  );
};

const getBounceInfo = async () => {
  return database.queryOne("CALL sp_get_bounce_info()");
};

const insertScheduler = async (payload, userDetails, fileDetails) => {
  const { to, subject, content, is_file_upload, cc } = payload;
  console.log(payload,"payload")
  const { user_id, companyId } = userDetails;
  const attachmentNames = fileDetails?.map((file) => file.filename).join(",");
  const attachmentTypes = fileDetails?.map((file) => file.mimetype).join(",");
  const attachmentPaths = fileDetails?.map((file) => file.path).join(",");
  const recipients = to.split(",").map((email) => email.trim());
  console.log(recipients.length, "recipients");
  const p_cc = cc ? cc : null;
  const results = [];

  for (let i = 0; i < recipients.length; i++) {
    const result = await database.query(
      "CALL ambit_insert_scheduler_details(?,?,?,?,?,?,?,?,?,?)",
      [
        companyId,
        recipients[i],
        subject,
        content,
        user_id,
        attachmentNames,
        attachmentTypes,
        attachmentPaths,
        is_file_upload,
        p_cc
      ]
    );
    results.push(result);
  }

  return results;
};


module.exports = {
  getAllEmailScheduleForMailSending,
  getBounceInfo,
  insertScheduler,
};
