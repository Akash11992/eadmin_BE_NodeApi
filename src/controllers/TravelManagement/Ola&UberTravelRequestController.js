const uploadOlaUberRequestModel = require("../../models/TravelManagement/Ola&UberTravelRequestModel");
const XLSX = require("xlsx");
const path = require("path");
const ValidationException = require("../../../exceptions/validationException");
const NotFoundException = require("../../../exceptions/notFoundException");
const {
  generateHtmlTemplate,
} = require("../../../templates/EmailApproval/emailApprovalTemplate");
require("dotenv").config();

// Utility function to validate headers
const validateHeaders = (fileHeaders, expectedHeaders, vendor_name) => {
  const normalizeHeader = (header) => {
    return vendor_name == "1"
      ? header.trim().replace(/\s+/g, "_")
      : header.trim().toLowerCase().replace(/\s+/g, "_").replace(/[^\w]/g, "");
  };

  const normalizedFileHeaders = fileHeaders.map(normalizeHeader);
  const normalizedExpectedHeaders = expectedHeaders.map(normalizeHeader);

  const missingHeaders = normalizedExpectedHeaders.filter(
    (header) => !normalizedFileHeaders.includes(header)
  );

  if (missingHeaders.length > 0) {
    throw new Error(
      `Wrong file format. Missing headers: ${missingHeaders.join(", ")}`
    );
  }

  return normalizedFileHeaders; // optionally return for reuse
};

// Utility function to process files
const processFiles = async (files, expectedHeaders, vendor_name) => {
  let mergedData = [];
  console.log(expectedHeaders, "expectedHeaders");
  await Promise.all(
    files.map(async (file) => {
      const fileExtension = path.extname(file.originalname).toLowerCase();
      if (fileExtension !== ".csv" && fileExtension !== ".xlsx") {
        throw new Error("Only .csv or .xlsx files are allowed.");
      }

      const workbook = XLSX.readFile(file.path);
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
      if (jsonData.length > 0) {
        const fileHeaders = jsonData[0];
        const normalizedFileHeaders = validateHeaders(
          fileHeaders,
          expectedHeaders,
          vendor_name
        );
        // Filter out empty rows
        const dataRows = jsonData
          .slice(1)
          .filter(
            (row) =>
              Array.isArray(row) &&
              row.some(
                (cell) => cell !== undefined && cell !== null && cell !== ""
              )
          );

        const dataObjects = dataRows.map((row) => {
          let obj = {};
          normalizedFileHeaders.forEach((normalizedHeader, index) => {
            let cellValue = row[index];

            if (
              typeof cellValue === "number" &&
              [
                "transaction_timestamp_utc",
                "request_date_utc",
                "request_time_utc",
                "request_date_local",
                "request_time_local",
                "dropoff_date_utc",
                "dropoff_time_utc",
                "dropoff_date_local",
                "dropoff_time_local",
                "uber_charges_invoice_date",
                "partner_charges_invoice_date",
                "Txn_Time",
                "Trip_Start_Time",
                "Trip_Stop_Time",
                "Date_of_Invoice",
              ].includes(normalizedHeader)
            ) {
              try {
                // Convert to mm-dd-yyyy
                const dateStr = XLSX.SSF.format("mm-dd-yyyy", cellValue);
                obj[normalizedHeader] = dateStr;
              } catch (e) {
                obj[normalizedHeader] = cellValue;
              }
            } else {
              obj[normalizedHeader] = cellValue ?? null;
            }
          });
          return obj;
        });

        mergedData = mergedData.concat(dataObjects);
      }
    })
  );
  return mergedData;
};

// Controller for Ola/Uber Travel Request Details
const OlaUberTravelRequestDetails = async (req, res) => {
  const userDetails = req.user;
  const { vendor_name, company_name, from_date, to_date } = req.body;
  const files = req.files;
  if (!vendor_name || !company_name || !from_date || !to_date) {
    throw new ValidationException(
      "vendor_name, company_name, from_date, and to_date are required."
    );
  }

  if (!files || files.length === 0) {
    throw new ValidationException("No files uploaded.");
  }

  const expectedHeaders =
    vendor_name === "1"
      ? [
          "Txn_Time",
          "Txn_Type",
          "Booking_Id",
          "Pickup_State",
          "Amount_Payable",
          "Amount_Collected",
          "Actual_Amount",
          "Total_Base_Bill",
          "Total_GST",
          "Commission_Invoice_No",
          "Commission_Amount",
          "Commission_Taxable_Amount",
          "Commission_Base_Bill",
          "Commission_CGST",
          "Commission_SGST",
          "Commission_UTGST",
          "Commission_IGST",
          "Commission_Discount",
          "Operator_Invoice_No",
          "Driver_Amount",
          "Driver_Taxable_Amount",
          "Driver_Base_Bill",
          "Driver_CGST",
          "Driver_SGST",
          "Driver_UTGST",
          "Driver_IGST",
          "Driver_Discount",
          "Driver_Name",
          "Operator_State",
          "Insurance_Fee",
          "Insurance_Fee_Waiver",
          "Insurance_Invoice_No",
          "Employee_Name",
          "Employee_Phone_No",
          "Employee_Gender",
          "Employee_Group_Name",
          "Trip_Start_Time",
          "Trip_Stop_Time",
          "Billed_Trip_Duration",
          "Trip_Distance",
          "Pickup_Location",
          "Drop_Location",
          "Waypoints_Location",
          "Is_Budget_Override",
          "City",
          "Cab_Details",
          "Ride_Reason",
          "Ride_Comment",
          "Expense_Code",
          "Manager_Name",
          "Manager_Email_Address",
          "Employee_Code",
          "Employee_Band",
          "Employee_Cost_Center",
          "Employee_Designation",
          "Employee_Base_Location",
          "Custom_Field_1",
          "Custom_Field_2",
          "Custom_Field_3",
          "Custom_Field_4",
          "Custom_Field_5",
          "OLA_GSTIN_No",
          "Client's_GSTIN_No",
          "Ola_SAC_Code",
          "Date_of_Invoice",
        ]
      : [
          "tripeats_id",
          "transaction_timestamp_utc",
          "request_date_utc",
          "request_time_utc",
          "request_date_local",
          "request_time_local",
          "dropoff_date_utc",
          "dropoff_time_utc",
          "dropoff_date_local",
          "dropoff_time_local",
          "request_timezone_offset_from_utc",
          "first_name",
          "last_name",
          "email",
          "employee_id",
          "service",
          "city",
          "distance_mi",
          "duration_min",
          "pickup_address",
          "dropoff_address",
          "expense_code",
          "expense_memo",
          "invoices",
          "program",
          "group",
          "payment_method",
          "transaction_type",
          "fare_in_local_currency_excl_taxes",
          "taxes_in_local_currency",
          "tip_in_local_currency",
          "transaction_amount_in_local_currency_incl_taxes",
          "local_currency_code",
          "fare_in_inr_excl_taxes",
          "taxes_in_inr",
          "tip_in_inr",
          "transaction_amount_in_inr_incl_taxes",
          "estimated_service_and_technology_fee_incl_taxes_if_any_in_inr",
          "invoice_number",
          "deductions_in_local_currency",
          "network_transaction_id",
          "isgrouporder",
          "fulfilment_type",
          "country",
          "cancellation_type",
          "uber_chargeslocal_currency",
          "uber_promotionsdiscounts_local_currency",
          "uber_charges_cgstlocal_currency",
          "uber_charges_sgstlocal_currency",
          "uber_charges_igstlocal_currency",
          "total_taxes_on_uber_chargeslocal_currency",
          "total_uber_chargeslocal_currency",
          "partner_chargeslocal_currency",
          "partner_charges_cgstlocal_currency",
          "partner_charges_sgstlocal_currency",
          "partner_charges_igstlocal_currency",
          "total_taxes_on_partner_chargeslocal_currency",
          "total_partner_chargeslocal_currency",
          "tip_local_currency",
          "other_chargeslocal_currency",
          "total_chargeslocal_currency",
          "membership_savingslocal_currency",
          "uber_charges_invoice_",
          "uber_charges_invoice_date",
          "uber_charges_invoice_link",
          "uber_charges_invoice_file_name",
          "partner_charges_invoice_",
          "partner_charges_invoice_date",
          "partner_charges_invoice_link",
          "partner_charges_invoice_file_name",
          "partner_tax_id",
          "partner_name",
          "partner_address_and_postal_code",
        ];

  const mergedData = await processFiles(files, expectedHeaders, vendor_name);

  const result = await uploadOlaUberRequestModel.OlaUberBulkData(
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
    message: result,
    mergedData,
  };
};

const getOlaLogFileSummaryDetails = async (req, res) => {
  const { company_name, from_date, to_date, vendor_id, report_type } = req.body;
  userDetails = req.user;
  if (
    !company_name ||
    !from_date ||
    !to_date ||
    !vendor_id ||
    report_type === "Select" ||
    !report_type
  ) {
    throw new ValidationException("Please Fill All Mandatory fields");
  } else {
    const getOlaLogFileSummary =
      await uploadOlaUberRequestModel.getOlaLogFileSummaryData(
        company_name,
        from_date,
        to_date,
        vendor_id,
        report_type
      );

    let uberData;
    let olaData;
    if (vendor_id?.length === 1) {
      olaData = vendor_id[0] === "1" ? getOlaLogFileSummary[0] : [];
      uberData = vendor_id[0] === "2" ? getOlaLogFileSummary[0] : [];
    } else {
      olaData = getOlaLogFileSummary[0];
      uberData = getOlaLogFileSummary[1];
    }

    const responsePayload = {
      success: true,
      olaData,
      uberData,
      message: "Ola and Uber Log File Summary fetched successfully.",
    };
    return responsePayload;
  }
};

const getOlaFileLogDetails = async (req, res) => {
  const { module_type, user_id } = req.body;
  if (!module_type || !user_id) {
    throw new ValidationException("Input field is required!");
  }

  const validModuleTypes = ["Travel_Management", "Courier_Report"];
  if (!validModuleTypes.includes(module_type)) {
    throw new ValidationException(
      `Invalid module type. Allowed values are ${validModuleTypes.join(", ")}`
    );
  }

  const getOlalog = await uploadOlaUberRequestModel.getOlalogData(
    module_type,
    user_id
  );

  if (!getOlalog || getOlalog.length === 0) {
    throw new NotFoundException("Details Not found");
  }

  const basePath = `${process.env.PROTOCOL}://${req.get(
    "host"
  )}/uploads/travel_ola_details`;

  for (let i = 0; i < getOlalog.length; i++) {
    const attachmentName = getOlalog[i].attachment_name;

    if (attachmentName) {
      const attachmentUrls = attachmentName
        .split(",")
        .map((fileName) => `${basePath}/${fileName.trim()}`);

      getOlalog[i].attachment_urls = attachmentUrls;
    } else {
      getOlalog[i].attachment_urls = [];
    }
  }
  return {
    success: true,
    error: false,
    message: "Details fetched successfully.",
    data: getOlalog,
  };
};

const deleteOlaFileDetails = async (req, res) => {
  const attachment_id = req.params;
  const userDetails = req.user;

  if (!attachment_id) {
    throw new ValidationException(
      "Attachment ID is required for deleting ola file"
    );
  }

  const deleteolafilelog = await uploadOlaUberRequestModel.deleteolafilelogData(
    attachment_id,
    userDetails.user_id
  );

  return {
    success: true,
    message: "Deleted successfully",
    data: deleteolafilelog,
  };
};

const getOlatripBookingsDetails = async (req, res) => {
  const getOlatripBookings =
    await uploadOlaUberRequestModel.getOlatripBookingsData();

  if (getOlatripBookings.length === 0) {
    throw new NotFoundException("Ola Trip Bookings Details Not found");
  }
  return {
    success: true,
    data: getOlatripBookings,
  };
};

const getPaymentSummaryReportDetails = async (req, res) => {
  const payload = req.body;
  const getOlaLogFileSummary =
    await uploadOlaUberRequestModel.getUberPaymentSummaryData(payload);
  if (getOlaLogFileSummary.length === 0) {
    throw new NotFoundException("Uber Payment Summary Details Not found");
  }
  return {
    success: true,
    olaAmount: getOlaLogFileSummary[0].ola_amount,
    uberAmount: getOlaLogFileSummary[0].Difference_Amount,
  };
};

const getOlaUberMailMapping = async (req, res) => {
  const payload = req.body;
  const userDetails = req.user;
  const addTravelRequest =
    await uploadOlaUberRequestModel.getOlaUberMailMapping(payload, userDetails);
  return {
    success: true,
    message: "Data fetched successfully",
    data: addTravelRequest,
  };
};

const getMappedId = async (req, res) => {
  const payload = req.body;
  const getMappedId = await uploadOlaUberRequestModel.getMappedId(payload);
  console.log(getMappedId,"getMappedId")
  return {
    success: true,
    message: "Data fetched successfully",
    data: getMappedId,
  };
};
const insertOlaUberSummaryMail = async (req, res) => {
  const payload = req.body;
  const userDetails = req.user;

  const updatedData = await uploadOlaUberRequestModel.insertOlaUberSummaryMail(
    payload,
    userDetails.user_id
  );
  return {
    success: true,
    message: "Data Updated successfully",
    data: updatedData,
  };
};
const hodApproval = async (req, res) => {
  const payload = req.params;
  if (!payload.status || !payload.id) {
    throw new ValidationException("missing fields");
  } else {
    const updatedData = await uploadOlaUberRequestModel.hodApproval(payload);
    isApproved = payload.status === "Approve" ? true : false;
    const isAlreadySubmitted =
      updatedData[0]?.result === "Response Already Submitted!";

    const html = generateHtmlTemplate(
      isAlreadySubmitted
        ? "Submission Not Allowed"
        : isApproved
        ? "Approved"
        : " Rejected",
      isAlreadySubmitted
        ? "You have already submitted a response for this request."
        : updatedData[0]?.result,
      isAlreadySubmitted ? "⚠️" : isApproved ? "✔" : "✘",
      isAlreadySubmitted ? "#ffc107" : isApproved ? "#4caf50" : "#f44336"
    );
    res.send(html);
  }
};
module.exports = {
  OlaUberTravelRequestDetails,
  getOlaLogFileSummaryDetails,
  getOlaFileLogDetails,
  deleteOlaFileDetails,
  getOlatripBookingsDetails,
  getPaymentSummaryReportDetails,
  hodApproval,
  insertOlaUberSummaryMail,
  getMappedId,
  getOlaUberMailMapping,
};
