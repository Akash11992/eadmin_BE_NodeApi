const express = require("express");
const multer = require("multer");
const fs = require("fs");
const attachmentController = require("../../controllers/Attachment/attachmentController");
const fileUploadValidate = require("../../middlewares/fileValidation");
const autoWrapRoutes = require("../../../utils/autoWrapRoutes");
const router = autoWrapRoutes(express.Router());
const VerifyToken = require("../../middlewares/authMiddleware");

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dir = "attachments/";
    // Check if the directory exists, if not create it
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    const modifiedName = file.originalname.replace(/\s+/g, "");
    cb(null, modifiedName);
  },
});

const upload = multer({ storage: storage });

router.post(
  "/uploadAttachment",
  upload.single("attachment"),
  fileUploadValidate,VerifyToken,
  attachmentController.insertAttachment
);

router.post("/getAttachments",VerifyToken, attachmentController.getAttachment);

router.put(
  "/updateAttachment",
  upload.single("attachment"),
  fileUploadValidate,VerifyToken,
  attachmentController.updateAttachment
);
module.exports = router;
