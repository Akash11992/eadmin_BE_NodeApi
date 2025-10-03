const {mysqlPool} = require('../../config/db');

// Middleware for logging requests, responses, and errors
async function logMiddleware(req, res, next) {
    const { method, url } = req;

    // Handle files and request body properly
    let requestBody;
    if (Object.keys(req.body).length !== 0) {
        requestBody = JSON.stringify(req.body);
    } else if (req.files || req.file) {
        requestBody = JSON.stringify(req.files || req.file);  // Handling file upload data
    } else {
        requestBody = '{}';  // If no body or files, fallback to empty JSON
    }
    let responseBody = null;
    const oldSend = res.send;
    // Override res.send to capture the response body
    res.send = function (data) {
        responseBody = typeof data === 'object' ? JSON.stringify(data) : data;
        oldSend.apply(res, arguments);
    };


    res.on('finish', async function (data) {
        let statusCode = Number.isInteger(res.statusCode) ? res.statusCode : 500;  // Default to 500 if not a valid integer
        let errorMsg = statusCode >= 400 ? `Error occurred with status ${statusCode}` : null;


        const logData = {
            method: method || null,
            url: url || null,
            requestBody: requestBody || null,
            responseBody: responseBody || null,
            statusCode: statusCode || null,
            errorMsg: errorMsg || null,
            errorStack: null  // Assuming there's no stack trace for now
        };
        console.log('Logging data to DB:', logData);  // Log data to check for undefined
        // Insert into logs after response is sent
        try {

            const query = 'CALL AMBIT_LOGS_SP(?, ?, ?, ?, ?, ?, ?)';
            mysqlPool.query(query, [
                logData.method,
                logData.url,
                logData.requestBody,
                logData.responseBody,
                logData.statusCode,
                logData.errorMsg,
                logData.errorStack
            ], (error, results) => {
                if (error) {
                    console.error('Error executing stored procedure:', error);
                } else {
                    console.log('Log data inserted successfully via stored procedure.');
                }

            });

        } catch (err) {
            console.error("Error logging to DB:", err);
        }
    });

    next();
}

// Error handling middleware
async function errorLogger(err, req, res, next) {
    const { method, url } = req;
    let requestBody = JSON.stringify(req.body || {});
    let errorMsg = err.message;

    try {
        const query = 'CALL AMBIT_LOGS_SP(?, ?, ?, ?, ?, ?, ?)';
        mysqlPool.query(query, [
            method,
            url,
            requestBody,
            null,  // No response body in error case
            500,   // Internal Server Error
            errorMsg,
            null   // No error stack for now
        ], (error, _results) => {
            if (error) {
                console.error('Error executing stored procedure during error logging:', error);
            } else {
                console.log('Error log inserted successfully via stored procedure.');
            }
        });
    } catch (dbErr) {
        console.error("Error logging to DB:", dbErr);
    }

    res.status(500).send('Internal Server Error');
}


module.exports = {
    logMiddleware,
    errorLogger
};