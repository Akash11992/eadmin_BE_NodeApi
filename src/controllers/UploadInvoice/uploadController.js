const uploadModel = require("../../models/UploadInvoice/uploadModel")
const XLSX = require('xlsx');
let serialNumber = 1; // Start with a serial number of 1

// const getuploadFile = (req, res) => {
//     const file = req.file;
//     if (!file) {
//         return res.status(400).send('No file uploaded.');
//     }
//     const workbook = XLSX.readFile(file.path); 
//     const worksheet = workbook.Sheets[workbook.SheetNames[0]];
//     const jsonData = XLSX.utils.sheet_to_json(worksheet, { raw: false });
 
//     console.log(jsonData, "jsonData");

//     const result = uploadModel.uploadBulkData(req.body,req.file,jsonData)
//     res.json({message:"data inserted successfully!",success:true,error:false})

// }
const getuploadFile = (req, res) => {
    const files = req.files;  // Get multiple files
    if (!files || files.length === 0) {
        return res.status(400).send('No files uploaded.');
    }

    let mergedData = [];

    // Process each file and merge the data
    files.forEach((file) => {
        const workbook = XLSX.readFile(file.path);
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { raw: false });

        mergedData = mergedData.concat(jsonData);  // Merge all data into one array
    });

    // Now create a new Excel workbook and worksheet with the merged data
    const newWorkbook = XLSX.utils.book_new();
    const newWorksheet = XLSX.utils.json_to_sheet(mergedData);
    XLSX.utils.book_append_sheet(newWorkbook, newWorksheet, 'MergedData');

    // Save the new merged file
    const mergedFilePath = `uploads/merged_${serialNumber}.xlsx`;
    // const mergedFilePath = `uploads/merged_${Date.now()}.xlsx`;
    XLSX.writeFile(newWorkbook, mergedFilePath);

    console.log('Merged Data:', mergedData);

    // Call model to insert merged data
    const result = uploadModel.uploadBulkData(req.body, files, mergedData);
    serialNumber++;
    res.json({
        message: "Files merged and data inserted successfully!",
        success: true,
        error: false,
        mergedFilePath  // You can also send back the merged file path
    });
}

 
module.exports = { getuploadFile }