const cron = require('node-cron');
const { fetchAndSyncData, travelOlaUberReminderJob, courierAWBNoReminderJob, AMCReminderJob, PettyCashAdmin, GetPettyCashMinBalanceReminder, PettyCashUserApproval, PettyCashAdminApproval, PettyCashRejectMail, inventoryReminder } = require('../services/syncService');
const logger = require('../../utils/logger');

function scheduleJob(cronExpression, jobFunction, jobName) {
    cron.schedule(cronExpression, async () => {
        try {
            logger.info(`Starting job: ${jobName}`);
            await jobFunction();
            logger.info(`Completed job: ${jobName}`);
        } catch (error) {
            logger.error(`Error in job: ${jobName}`, error);
        }
    });
}

function initializeJobs() {
    scheduleJob('0 12 */7 * *', travelOlaUberReminderJob, 'Travel Ola/Uber Reminder Job');
    scheduleJob('0 12 * * *', courierAWBNoReminderJob, 'Courier AWB No Reminder Job');
    scheduleJob('0 12 * * *', AMCReminderJob, 'AMC Reminder Job');
    //  scheduleJob('* * * * *', inventoryReminder, 'Inventory Reminder Job');
    // scheduleJob('* * * * *', AMCReminderJob, 'AMC Reminder Job');
    //scheduleJob('0 12 * * 5', PettyCashAdmin, 'PettyCash Approval');
    // scheduleJob('0 10 * * 5', PettyCashUserApproval, 'PettyCash userApproval'); //weekly friday 10 am
    //  scheduleJob('* * * * *', PettyCashUserApproval, 'PettyCash userApproval');
    //scheduleJob('* 12 * * *', PettyCashAdminApproval, 'PettyCash adminApproval');
    //scheduleJob('* * * * *', PettyCashAdminApproval, 'PettyCash adminApproval');
    //scheduleJob('* 10,18 * * *', GetPettyCashMinBalanceReminder, 'PettyCash Min Balance Reminder Job');
    //scheduleJob('* * * * *', PettyCashRejectMail, 'PettyCash rejectedMail');
    // scheduleJob('51 15 * * *', fetchAndSyncData, 'Fetch and Sync Data Job');
}

module.exports = { initializeJobs };