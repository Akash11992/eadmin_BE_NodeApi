const attachmentModel = require("../../models/Attachments/attachmentModel");
const { REFERENCE_ENUM } = require("../../../enum/reference");
require("dotenv").config();
let userDetails;

const insertAttachment = async (req, res) => {
  const payload = req.body;
  const file = req.file;
  if (payload.referenceName !== REFERENCE_ENUM.CUSTOMER_SATISFACTION) {
    userDetails = req.user;
  } else {
    userDetails = {
      user_id: null,
      companyId: null,
    };
  }
  await attachmentModel.insertAttachment(payload, file, userDetails);
  const result = {
    message: "File uploaded successfully",
  };
  return result;
};

const getAttachment = async (req, res) => {
  const payload = req.body;
  if (payload.referenceName !== REFERENCE_ENUM.CUSTOMER_SATISFACTION) {
    userDetails = req.user;
  } else {
    userDetails = {
      user_id: null,
      companyId: null,
    };
  }
  const getData = await attachmentModel.getAttachment(payload, userDetails);

  if (getData) {
    getData.forEach((item) => {
      if (item.attachment_path) {
        item.attachment_path = `${process.env.PROTOCOL}://${req.get("host")}${
          item.attachment_path
        }`;
      }
    });
  }
  return getData;
};
const updateAttachment = async (req, res) => {
  const payload = req.body;
  const file = req.file;
  if (payload.referenceName !== REFERENCE_ENUM.CUSTOMER_SATISFACTION) {
    userDetails = req.user;
  } else {
    userDetails = {
      user_id: null,
      companyId: null,
    };
  }
  await attachmentModel.updateAttachment(payload, file, userDetails);
  const result = { message: "File updated successfully" };
  return result;
};

module.exports = { insertAttachment, getAttachment, updateAttachment };
