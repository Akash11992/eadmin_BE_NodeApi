const express = require("express");
const emailSchedulerController = require("../../controllers/SettingModules/emailDetailsController");
const router = express.Router();

// Existing route for `sp_get_email_scheduler_data`
router.post("/getemailscheduler", emailSchedulerController.getEmailSchedulerData);

// New route for `sp_get_email_status`
router.get("/getemailstatus", emailSchedulerController.getEmailStatus);

module.exports = router;
