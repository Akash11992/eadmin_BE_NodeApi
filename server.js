require('dotenv').config();
const express = require("express");
const bodyParser = require("body-parser");
const cookieParser = require('cookie-parser');
const exceptionHandler = require("./src/middlewares/exceptionHandlerMiddleware");
const { initializeJobs } = require('./src/jobs/syncJob');
const helmet = require('helmet');
const cors = require('./config/cors');
const { logMiddleware } = require('./src/middlewares/logMiddleware');
const router = require("./src/routes/routes");
const { fetchAndSyncData } = require('./src/services/syncService');
const ssoSession = require('./config/ssoSession');
const app = express();
const PORT = process.env.PORT || 4000;

app.use(cookieParser());
app.use(express.json());
app.use(bodyParser.urlencoded({ limit: '1024mb', extended: true }));
app.use(bodyParser.json({ limit: '1024mb' }));
app.use(cors);
app.use(helmet());
router(app);
app.use(logMiddleware);
app.use(exceptionHandler); 
initializeJobs();

ssoSession(app);

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});


app.get('/update-sync-schedule', async (req, res) => {
    try {
        // Reschedule the job with the hardcoded time
        await fetchAndSyncData();

        res.status(200).json({ message: "Sync job schedule updated with hardcoded time." });
    } catch (error) {
        res.status(500).json({ error: "Failed to update sync job schedule." });
    }
});
