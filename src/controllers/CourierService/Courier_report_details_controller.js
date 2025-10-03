const uploadOlaUberRequestModel = require("../../models/CourierService/Courier_report_details_model");
const XLSX = require("xlsx");
const fs = require("fs");
const path = require("path");
const ValidationException = require("../../../exceptions/validationException");
const NotFoundException = require("../../../exceptions/notFoundException");
const moment = require("moment");

let serialNumber = 1;

const CourierReportDetails = async (req, res) => {
  let userDetails;
  userDetails = req.user;

  const { vendor_name, company_name, from_date, to_date } = req.body;
  const files = req.files;

  console.log(req.body, "req.body");
  if (!vendor_name || !company_name || !from_date || !to_date) {
    throw new ValidationException(
      "Vendor Name, Company Name, From Date, and To Date are required."
    );
  }

  if (!files || files.length === 0) {
    throw new NotFoundException("No files uploaded.");
  }

  // Define the expected headers
  const expectedHeaders = [
    "CCUSTCODE",
    "CCONTRACTID",
    "CSERVICECENTER",
    "CSTBCODE",
    "CINVOICENBR",
    "DINVDATE",
    "CPRODCODE",
    "CPRODTYPE",
    "CAWBNO",
    "CCRCRDREF",
    "DBATCHDT",
    "CORGAREA",
    "CDSTAREA",
    "NACTWGT",
    "NCHRGWT",
    "NPCS",
    "NFREIGHT",
    "NESSCHRG",
    "NPESCHRG",
    "NFSAMT",
    "NCAFAMT",
    "NADDISRCHG",
    "NAWBFEES",
    "NCOMVAL",
    "NDCCHRG",
    "NDGRCHGS",
    "NDICHARGE",
    "NDLCHARGE",
    "NDLRETCHRG",
    "NDOCCHRG",
    "NDODAMT",
    "NDVCHARGE",
    "NECCCHGS",
    "NELRSKCHGS",
    "NFODCHRG",
    "NGOGREENCHGS",
    "NHVPCCHGS",
    "NIDCCHGS",
    "NMISCCHG1",
    "NNEWRAS",
    "NODACHRG",
    "NOHSCHGS",
    "NOWSPCHGS",
    "NPCKCANCHG",
    "NPKGCHARGE",
    "NRESTDSTCHGS",
    "NRISKHCHGS",
    "NTDDCHRG",
    "NVALCHGS",
    "NTOPAYAMT",
    "NTOTALAMT",
    "CDESTPIN",
    "NDECLVAL",
    "NDBACHRG",
    "NINTLVAS",
    "OTP_CHARGE",
  ];

  let mergedData = [];
  await Promise.all(
    files.map(async (file) => {
      const workbook = XLSX.readFile(file.path);
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(worksheet, {
        header: 1,
        raw: false,
      });

      if (jsonData.length > 0) {
        // Extract and normalize headers from the file
        const fileHeaders = jsonData[0].map((header) =>
          header.trim().toUpperCase()
        );
        // Validate file headers
        //         const invalidHeaders = expectedHeaders.filter(
        //           (header) => !fileHeaders.includes(header)
        //         );
        //         console.log(fileHeaders, "fileHeaders")
        // console.log(invalidHeaders,"invalidHeaders")
        // if (invalidHeaders.length > 0) {
        //   throw new ValidationException(
        //     "Wrong file format. The uploaded file headers do not match the expected headers."
        //   );
        // }
        // Map each row to an object with expected headers
        const dataObjects = jsonData.slice(1).map((row) => {
          let mappedRow = {};
          expectedHeaders.forEach((header) => {
            const columnIndex = fileHeaders.indexOf(header);
            let cellValue = row[columnIndex] || null;

            // Format date fields to YYYY-MM-DD
            if (["DINVDATE", "DBATCHDT"].includes(header) && cellValue) {
              const parsedDate = moment(
                cellValue,
                ["DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD"],
                true
              );
              mappedRow[header] = parsedDate.isValid()
                ? parsedDate.format("YYYY-MM-DD")
                : null;
            } else {
              mappedRow[header] = cellValue;
            }
          });
          return mappedRow;
        });

        mergedData = mergedData.concat(dataObjects);
      }
    })
  );

  await uploadOlaUberRequestModel.CourierReportBulkData(
    vendor_name,
    company_name,
    from_date,
    to_date,
    req.files,
    mergedData,
    userDetails
  );

  return {
    success: true,
    error: false,
    message: "Files uploaded and saved successfully!",
    mergedData,
  };
};

/*************************************************************/

const getCourierReportFileSummaryDetails = async (req, res) => {
  const company_name = req.body.company_name;
  const from_date = req.body.from_date;
  const to_date = req.body.to_date;
  const vendor_id = req.body.vendor_id;
  const report_type = req.body.report_type;
  userDetails = req.user;
  console.log(req.body, "g");
  if (!company_name || !from_date || !to_date || !vendor_id || !report_type) {
    throw new NotFoundException(
      "company_name, from_date, and to_date are required."
    );
  }
  const getCourierLogFileSummary =
    await uploadOlaUberRequestModel.getCourierReportLogFileSummaryData(
      company_name,
      from_date,
      to_date,
      vendor_id,
      report_type
    );
  console.log(getCourierLogFileSummary, "getCourierLogFileSummary");
  if (getCourierLogFileSummary.length === 0) {
    return {
      success: false,
      message: "Courier Report File Summary Details Not found",
      statusCode: 404,
    };
  } else {
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(getCourierLogFileSummary);
    XLSX.utils.book_append_sheet(workbook, worksheet, "CourierLogDeptWiseFile");

    const dirPath = path.join(
      __dirname,
      "../../uploads/courier_reports_details"
    );
    const fileName = `${company_name}_${report_type}.xlsx`;
    const filePath = path.join(dirPath, fileName);

    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }

    XLSX.writeFile(workbook, filePath);

    // Return the file path or a download link
    return {
      success: true,
      data: getCourierLogFileSummary,
      downloadLink: `${fileName}`,
      filePath, // Adjust path if needed
      statusCode: 200,
      message: "Report downloaded successfully.",
    };
  }
};

const parseExcelDate = (excelValue) => {
  if (typeof excelValue === "number") {
    // Excel stores date serials from Jan 1, 1900
    return new Date(Math.round((excelValue - 25569) * 86400 * 1000));
  } else {
    const parsed = new Date(excelValue);
    return isNaN(parsed.getTime()) ? null : parsed;
  }
};

const CourierReportUploadDetails = async (req, res) => {
  const userDetails = req.user;
  const files = req.files;

  if (!files || files.length === 0) {
    throw new ValidationException("No file uploaded.");
  }

  const headerMapping = {
    "Employee Code": "emp_code",
    "Pickup Date": "shipping_date",
    "Delivery Date": "delivery_date",
    "Delivery Time": "delivery_time",
    "Consignee Name": "consignee_name",
    "Consignees Company Name": "consignee_company_name",
    "AirWay Bill No.": "Air_way_bill_no",
    "Pin Code": "Pincode",
    "Consignee Mobile No": "consignee_mobile_no",
    "Internal Courier Slip No.": "internal_courier_slip_no",
    "Courier Account Code": "courier_Account_code",
    "Recipient Name": "recipient_name",
    "Return Courier AWB No": "return_courier_airway_bill_no",
    "Courier Co. Name": "courier_co_name",
    "Official Or Personal": "official_or_personal",
    "Type Of Parcel": "type_of_courier",
    Reason: "reason",
    "Intl|dom|loc Courier": "intl_dom_loc",
    "Courier Weight": "courier_weight",
    "Courier Type": "courier_type",
    "Courier Status": "courier_status",
    Description: "description",
    "Created By": "created_by",
  };

  const validHeaders = Object.keys(headerMapping);

  // Headers to be ignored during validation
  const ignoredHeaders = [
    "Ref Unique No",
    "State",
    "Destination",
    "Intl|Dom|Loc Courier",
    "Email",
    "File Name",
  ];

  let mergedData = [];

  await Promise.all(
    files.map(async (file) => {
      const fileExtension = path.extname(file.originalname).toLowerCase();
      if (fileExtension !== ".csv" && fileExtension !== ".xlsx") {
        throw new Error(
          "Wrong format file. Only .csv or .xlsx files are allowed."
        );
      }
      const workbook = XLSX.readFile(file.path);
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

      if (jsonData.length > 0) {
        const headers = jsonData[0].map((header) => header.trim()); // Trim headers to avoid whitespace issues

        // Validate headers against allowed headers and ignore specified headers
        const invalidHeaders = headers.filter(
          (header) =>
            !validHeaders.includes(header) && !ignoredHeaders.includes(header)
        );
        if (invalidHeaders.length > 0) {
          throw new Error(
            `Invalid file headers detected: ${invalidHeaders.join(
              ", "
            )}. Please ensure the headers match the required format.`
          );
        }

        const dataObjects = jsonData.slice(1).map((row) => {
          let obj = {};
          headers.forEach((header, index) => {
            if (!ignoredHeaders.includes(header)) {
              const dbColumn = headerMapping[header];
              if (dbColumn) {
                let value = row[index];

                // Date parsing logic
                if (["Pickup Date", "Delivery Date"].includes(header)) {
                  const dateValue = parseExcelDate(value);
                  obj[dbColumn] = dateValue;
                } else {
                  obj[dbColumn] = value;
                }
              }
            }
          });
          return obj;
        });

        mergedData = mergedData.concat(dataObjects);
      }
    })
  );

  await uploadOlaUberRequestModel.CourierReportUploadData(
    files,
    mergedData,
    userDetails
  );

  return {
    message: "Files processed successfully!",
    success: true,
    error: false,
    mergedData,
  };
};

const InwardCourierReportUploadDetails = async (req, res) => {
  const userDetails = req.user;

  const files = req.files; // Uploaded files

  if (!files || files.length === 0) {
    throw new ValidationException("No files uploaded.");
  }

  const headerMapping = {
    "Emp Id": "empId",
    "Recipient Name": "shipper_name",
    Department: "department",
    Date: "shipping_date",
    Time: "time",
    "Sender Name": "consigneeName",
    "Sender Company Name": "consignee_company_name",
    Pincode: "pincode",
    "Location Name": "location",
    "Mobile No.": "mobile_no",
    "Courier Co. Name": "courier_co_name",
    "Type of Parcel": "type_of_parcel",
    "Courier Type": "courier_type",
    "Return Courier AWB No": "return_courier_airway_bill_no",
    "Reverse PickUp Token No": "reverse_pickup_tokenno",
    "Dispatch Team": "received_name",
    "Received By": "received_by",
    "Consignment No.": "consignment_no",
    "No of Letters": "no_of_letters",
    Description: "discription",
    "Created By": "created_by",
  };

  const expectedHeaders = Object.keys(headerMapping);
  const ignoreHeaders = ["Unique No.", "Status", "File Name"]; // Headers to ignore

  let mergedData = [];
  await Promise.all(
    files.map(async (file) => {
      const fileExtension = path.extname(file.originalname).toLowerCase();
      if (fileExtension !== ".csv" && fileExtension !== ".xlsx") {
        throw new Error(
          "Wrong format file. Only .csv or .xlsx files are allowed."
        );
      }

      const workbook = XLSX.readFile(file.path);
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

      if (jsonData.length > 0) {
        const headers = jsonData[0];
        console.log(headers, "headers");

        // Check for unexpected headers, excluding those in ignoreHeaders
        const unexpectedHeaders = headers.filter(
          (header) =>
            !expectedHeaders.includes(header.trim()) &&
            !ignoreHeaders.includes(header.trim())
        );

        if (unexpectedHeaders.length > 0) {
          throw new ValidationException(
            `Invalid file. Unexpected headers found: ${unexpectedHeaders.join(
              ", "
            )}`
          );
        }

        const dataObjects = jsonData.slice(1).map((row) => {
          let obj = {};
          headers.forEach((header, index) => {
            const dbColumn = headerMapping[header.trim()];
            if (dbColumn) {
              let value = row[index];
              obj[dbColumn] = value;
            }
          });
          return obj;
        });

        mergedData = mergedData.concat(dataObjects);
      }
    })
  );

  if (mergedData.length === 0) {
    throw new ValidationException(
      "No valid data to process from the uploaded files."
    );
  }

  await uploadOlaUberRequestModel.InwardCourierReportUploadData(
    files,
    mergedData,
    userDetails
  );
  return {
    message: "Files processed successfully!",
    success: true,
    error: false,
    mergedData,
  };
};

module.exports = {
  CourierReportDetails,
  getCourierReportFileSummaryDetails,
  CourierReportUploadDetails,
  InwardCourierReportUploadDetails,
};
