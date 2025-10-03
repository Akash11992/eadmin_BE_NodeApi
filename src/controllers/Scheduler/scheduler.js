const schedulerModel = require("../../models/Scheduler/scheduleModel");
const CryptoJS = require("crypto-js");
const getAllEmailScheduleForMailSending = async (req, res) => {

  const result = await schedulerModel.getAllEmailScheduleForMailSending(
    req.body.email_status_id
  );
  const emailData = result[0];
  const groupedData = emailData?.reduce((acc, obj) => {
    const entries = Array.isArray(obj) ? obj : [obj];

    entries.forEach((entry) => {
      const key = entry?.scheduler_rule_id;
      if (!acc[key]) {
        let decryptedPassword = null;
        console.log(entry?.oauthPayload?.password, "entry?.oauthPayload?.password")
        if (entry?.oauthPayload?.password) {
          decryptedPassword = CryptoJS.AES.decrypt(
            entry.oauthPayload.password,
            process.env.SECRET_KEY
          ).toString(CryptoJS.enc.Utf8);
          entry.oauthPayload.password = decryptedPassword;
        }
        acc[key] = {
          scheduler_rule_id: entry.scheduler_rule_id,
          company_id: entry.company_id,
          send_email_date: entry.send_email_date,
          subject: entry.subject,
          recipients_email: entry.recipients_email,
          sender_email: entry.sender_email,
          oAuthPayload: entry.oauthPayload,
          contact_detail: entry.contact_detail,
          template_description: entry.template_description,
          email_status: entry.email_status,
          isEmailTrackingEnabled: entry.isEmailTrackingEnabled,
          providerName: obj.providerName,
          providerId: obj.providerId,
          cc: obj.cc,
          allAttachmentList: [],
        };
      }

      // Combine attachments
      if (
        entry.attachment_name &&
        !acc[key].allAttachmentList.some(
          (attachment) => attachment.attachmentName === entry.attachment_name
        )
      ) {
        let path = entry.attachment_path;
        if (path) path = path.replace(/\\/g, "/");
        acc[key].allAttachmentList.push({
          attachmentName: entry.attachment_name,
          type: entry.attachment_type,
          pathUrl: `${process.env.PROTOCOL}://${req.get("host")}/${path}`,
        });
      }
    });

    return acc;
  }, {});
  // Convert grouped data back to an array
  const data = Object.values(groupedData);
  const result2 = {
    success: true,
    error: false,
    message: "Scheduler Details fetched successfully!",
    count: data.length,
    data: data,
  }
  return result2
};
const getBounceInfo = async (req, res) => {
  const result = await schedulerModel.getBounceInfo();
  result[0].forEach((e) => {
    if (e.email_date) {
      let emailDate = new Date(e.email_date).toISOString().slice(0, 10);
      console.log("Email Date:", emailDate);
      e.email_date = emailDate;
    }
    if (e?.OAuth_Payload?.password) {
      let decryptedPassword = null;
      if (
        e?.OAuth_Payload?.password === null ||
        e?.OAuth_Payload?.password === undefined
      ) {
      } else {
        decryptedPassword = CryptoJS.AES.decrypt(
          e?.OAuth_Payload?.password,
          process.env.SECRET_KEY
        ).toString(CryptoJS.enc.Utf8);
        if (e?.OAuth_Payload?.password) {
          e.OAuth_Payload.password = decryptedPassword;
        }
      }
    }
  });

  const result2 = {
    success: true,
    error: false,
    message: "Bounce info fetched successfully!",
    count: result[0].length,
    data: result[0],
  }
  return result2;
};

const insertScheduler = async (req, res) => {
  const payload = req.body;
  const fileDetails = req.files || null
  const userDetails = req.user;
  const result = await schedulerModel.insertScheduler(payload, userDetails, fileDetails);
  return {
    success: true,
    result: result[0],
  };
};
module.exports = {
  getAllEmailScheduleForMailSending,
  getBounceInfo,
  insertScheduler,
};
