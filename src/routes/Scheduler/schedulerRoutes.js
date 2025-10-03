const express = require("express");
const schedulerController = require("../../controllers/Scheduler/scheduler");
const {
  updateSchedulerTableStatus,
} = require("../../controllers/Scheduler/mailScheduler");
const { refreshToken } = require("../../controllers/Scheduler/refreshToken");
const multer = require("multer");
const fs = require("fs");
const VerifyToken = require("../../middlewares/authMiddleware");
const autoWrapRoutes = require("../../../utils/autoWrapRoutes");
const router = autoWrapRoutes(express.Router());

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dir = "attachmentsEmails/";
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    const modifiedName = file.originalname.replace(/\s+/g, ""); // Remove spaces
    cb(null, modifiedName);
  },
});

const upload = multer({ storage: storage });

router.post(
  "/getAllEmailScheduleForMailSending",
  schedulerController.getAllEmailScheduleForMailSending
);
router.post("/updateMailSchedulerStatus", updateSchedulerTableStatus);
router.get("/refresh-token/:email", refreshToken);
router.get("/get-bounce-info", schedulerController.getBounceInfo);
router.post(
  "/addScheduler",
  upload.array("attachment"), VerifyToken,
  schedulerController.insertScheduler
);

module.exports = router;
