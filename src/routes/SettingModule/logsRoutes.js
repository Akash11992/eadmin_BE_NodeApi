const express = require('express');
const { addActivityLog,getActivityLogsList } = require('../../controllers/SettingModules/logsController');
const router = express.Router();

router.post('/activity-log', addActivityLog);
router.post('/getActivity-log', getActivityLogsList);

module.exports = router;
