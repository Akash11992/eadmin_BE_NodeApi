const {mysqlPool} = require('../../../config/db');
 
// const uploadBulkData = (body,files,mergedData) => {
    
//     const query = `CALL sp_file_upload(?,?,?,?,?,?)`;
 
//     // Call the stored procedure, passing the prettified JSON data
//     mysqlPool.query(query, [body.company_id,file.originalname,file.mimetype,file.path,JSON.stringify(mergedData),body.created_by], (error, results) => {
//         if (error) {
//             console.error('Error calling procedure:', error);
//         } else {
//             // Log the complete results to inspect the structure
//             // console.log('Results:', JSON.stringify(results, null, 2));  // Pretty print the results
//             console.log('data inserted successfully via stored procedure.');
//         }
//     });
// };
const uploadBulkData = (body, files, mergedData) => {
    const query = `CALL sp_file_upload(?,?,?,?,?,?)`;

    // Loop through each file and call the stored procedure for each one
    files.forEach((file) => {
        mysqlPool.query(query, [body.company_id, file.originalname, file.mimetype, file.path, JSON.stringify(mergedData), body.created_by], 
        (error, _results) => {
            if (error) {
                console.error('Error calling procedure:', error);
            } else {
                console.log('Data inserted successfully for file:', file.originalname);
            }
        });
    });
};

 
module.exports = { uploadBulkData };
