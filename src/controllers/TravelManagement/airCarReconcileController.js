 const ValidationException = require("../../../exceptions/validationException");
const airCarReconcileModel = require("../../models/TravelManagement/airCarReconcileModel");
const xlsx = require("xlsx");

require("dotenv").config();

const headerToColumnMap = {
  "Duty Id": "duty_id",
  Customer: "customer",
  "Booked by Name": "booked_by",
  Passengers: "passenger",
  "From city": "from_city",
  "Vehicle Group": "vehicle_group",
  "Start Date": "start_date",
  "Duty Type": "duty_type",
  "Invoice Number": "invoice_number",
  "Invoice Date": "invoice_date",
  "Invoice Amount": "invoice_amount",
  "Field - Travel Request No": "travel_request_no",
  "Garage Start Km": "garage_start_km",
  "Garage End Km": "garage_end_km",
  "Total KM": "total_km",
  "Extra KM": "extra_km",
  "Customer Extra KM cost/KM": "customer_extra_km_cost_km",
  "Extra KM Charge": "extra_km_charge",
  "Actual Garage Start Time": "actual_garage_start_time",
  "Garage End Time": "actual_garage_end_time",
  "Total Hours": "total_hours",
  "Extra Hours": "extra_hours",
  "Customer Extra Time cost/HR": "customer_extra_time_cost_hr",
  "Extra Hours Cost": "extra_hours_cost",
  "Airport Parking": "airport_parking",
  "Duty Subtotal (incl. Allowances)": "duty_subtotal (incl. Allowances)",
  "SGST (S)-6% - Invoice": "sgst",
  "CGST (S)-6% - Invoice": "cgst",
};

function excelDateToJSDate(serial) {
  const days = serial - 25569; // Subtract Excel epoch
  const date = new Date(days * 86400 * 1000); // Convert to milliseconds
  return date.toISOString().split("T")[0]; // Format date as YYYY-MM-DD
}

function excelTimeToJSTime(serial) {
  const totalSeconds = Math.round(serial * 86400); // Convert fraction to total seconds
  const hours = Math.floor(totalSeconds / 3600) % 24; // Extract hours
  const minutes = Math.floor(totalSeconds / 60) % 60; // Extract minutes
  const seconds = totalSeconds % 60; // Extract seconds
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(
    2,
    "0"
  )}:${String(seconds).padStart(2, "0")}`;
}

function mapHeadersToColumns(data, mapping) {
  return data.map((row) => {
    const mappedRow = {};
    for (const [header, value] of Object.entries(row)) {
      const dbColumn = mapping[header];
      if (dbColumn) {
        if (header === "Start Date" || header === "Invoice Date") {
          mappedRow[dbColumn] = excelDateToJSDate(value);
        } else if (
          header === "Garage End Time" ||
          header === "Actual Garage Start Time" ||
          header === "Total Hours" ||
          header === "Extra Hours"
        ) {
          mappedRow[dbColumn] = excelTimeToJSTime(value);
        } else {
          mappedRow[dbColumn] = value;
        }
      }
    }
    return mappedRow;
  });
}

function unmergeInvoiceColumns(worksheet) {
  const invoiceColumns = ["Invoice Number", "Invoice Date"];
  const columnIndexes = {};

  // Identify column indexes from the first row (headers)
  const range = xlsx.utils.decode_range(worksheet["!ref"]);
  for (let col = range.s.c; col <= range.e.c; col++) {
    const cellAddress = xlsx.utils.encode_cell({ r: range.s.r, c: col });
    const cellValue = worksheet[cellAddress]?.v;
    if (invoiceColumns.includes(cellValue)) {
      columnIndexes[cellValue] = col;
    }
  }

  // Unmerge only specific columns
  if (worksheet["!merges"]) {
    worksheet["!merges"].forEach((merge) => {
      const topLeftCell = xlsx.utils.encode_cell({
        r: merge.s.r,
        c: merge.s.c,
      });
      const mergedValue = worksheet[topLeftCell]
        ? worksheet[topLeftCell].v
        : "";

      if (Object.values(columnIndexes).includes(merge.s.c)) {
        for (let row = merge.s.r; row <= merge.e.r; row++) {
          const cellAddress = xlsx.utils.encode_cell({ r: row, c: merge.s.c });
          if (!worksheet[cellAddress]) {
            worksheet[cellAddress] = { v: mergedValue, t: "s" };
          }
        }
      }
    });
  }
}
const bulkInsertDetails = async (req, res) => {
  const file = req.file;
  const payload = req.body;
  const { type, vendor, fromDate, endDate } = payload;
  const userDetails = req.user;

  const MAX_SIZE = 5 * 1024 * 1024; // 5MB in bytes
  if (file && file.size > MAX_SIZE) {
    throw new ValidationException(
      "File size exceeds 5MB. Please upload a smaller file.")

  }

  if (!type || !vendor || !fromDate || !endDate || !file) {
    throw new ValidationException("Please fill Mandatory fields")
  }
  const workbook = xlsx.readFile(file.path);
  const sheetName = "MIS"; // Target sheet name
  const worksheet =
    workbook.Sheets[sheetName] || workbook.Sheets[workbook.SheetNames[0]];
  if (!worksheet) {
    throw new Error(`Sheet '${sheetName}' not found in the XLSX file.`);
  }
  unmergeInvoiceColumns(worksheet);
  const jsonData = xlsx.utils.sheet_to_json(worksheet);
  const finalData = mapHeadersToColumns(jsonData, headerToColumnMap);
  const result = await airCarReconcileModel.bulkInsertData(
    finalData,
    payload,
    userDetails,
    file
  );
  return {
    result: result[0],
    success: true,
    message: "Successfully Uploaded",
  };

};

const getFileDetails = async (req, res) => {
  const result = await airCarReconcileModel.getFileDetails(req);
  for (let i = 0; i < result.length; i++) {
    result[i].Document_URL = `${process.env.PROTOCOL}://${req.get(
      "host"
    )}/travelAirCar/${result[i].Document}`;
  }
  return {
    data: result,
    success: true,
  };
};
const deleteFileDetails = async (req, res) => {
  const payload = req.params;
  const userDetails = req.user;
  const result = await airCarReconcileModel.deleteFileDetails(
    payload,
    userDetails
  );
  return {
    data: result,
    success: true,
  };

};

const getReconcileRecords = async (req, res) => {

  const payload = req.body;
  const { type, vendor, fromDate, endDate, reportType } = payload;

  if (!type || !vendor || !fromDate || !endDate || !reportType) {
    throw new ValidationException(
      "Please Select Mode/Vendor/From Date/End Date/Report Type"
    );
  }
  const result = await airCarReconcileModel.getReconcileRecords(payload);
  return {
    data: result,
    success: true,
    message: "Details Fetch Successfully"
  };

};
module.exports = {
  bulkInsertDetails,
  getFileDetails,
  deleteFileDetails,
  getReconcileRecords
};
