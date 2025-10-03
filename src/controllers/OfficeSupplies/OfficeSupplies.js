const {
  ENUM_ITEM,
  EMAIL,
  APPROVE_TYPE,
  SECRETERY_CATEGORY,
  BUSINESS,
} = require("../../../enum/officeSupply");
const { ROLE_ENUM } = require("../../../enum/userRole");
const DatabaseException = require("../../../exceptions/databaseException");
const NotFoundException = require("../../../exceptions/notFoundException");
const ValidationException = require("../../../exceptions/validationException");
const {
  generateHtmlTemplate,
} = require("../../../templates/EmailApproval/emailApprovalTemplate");
const {
  OfficeSuppliesTemplate,
} = require("../../../templates/OfficeSupplies/OfficeSuppliesTemplate");
const { decrypt } = require("../../../utils/encryption");
const xlsx = require("xlsx");
const path = require("path");

const {
  getOfficeSupplieDropdown,
  addOfficeSupplyItem,
  getOfficeSupplyItems,
  deleteOfficeSupplyItemModel,
  updateOfficeSupplyItem,
  OfficeSuppliesRequestAddORUpdateData,
  getOfficeSupplieRequest,
  insertOrUpdateInventory,
  getInventoryRecords,
  deleteInventoryRecords,
  deleteOfficeSupplyRequest,
  approveStatus,
  getReport,
  addItem,
  getDetailsForVendor,
  BulkInventoryDetails,
  checkCurrentStock,
} = require("../../models/OfficeSupplies/OfficeSuppliesModel");
const { insertScheduler } = require("../../models/Scheduler/scheduleModel");
const {
  getBusiness,
} = require("../../models/SettingModule/companyRegistration");
const {
  getVendorlists,
} = require("../../models/VendorManagement/vendorModels");

const getOfficeSupplielist = async (req, res) => {
  const inputData = req.body;
  const userDetails = req.user;
  let filterDropdown;
  const result = await getOfficeSupplieDropdown(inputData);

  if (
    userDetails?.role_name !== ROLE_ENUM.ADMIN &&
    userDetails?.role_name !== ROLE_ENUM.SECURITY &&
    inputData.type === SECRETERY_CATEGORY.TYPE
  ) {
    filterDropdown = result.filter((item) =>
      SECRETERY_CATEGORY.NAME.includes(item.TOSCM_CATEGORY_NAME)
    );
  } else {
    filterDropdown = result;
  }
  if (!filterDropdown) {
    throw new NotFoundException("Result Not found");
  }
  return filterDropdown;
};

const addOfficeSupply = async (req, res) => {
  const inputData = req.body;

  const result = await addOfficeSupplyItem(inputData, req);

  if (result[0][0]?.message === ENUM_ITEM.EXIST) {
    throw new ValidationException(result[0][0]?.message);
  }
  return {
    message: "Office supply item added successfully",
    statusCode: 200,
    data: result[0],
  };
};

const getOfficeSupplyItemsList = async (req, res) => {
  const inputData = req.body;
  const result = await getOfficeSupplyItems(inputData);
  if (!result || result.length === 0) {
    throw new NotFoundException("No records found");
  }
  return {
    message: "Office supply items retrieved successfully",
    statusCode: 200,
    data: result,
  };
};

const deleteOfficeSupplyItem = async (req, res) => {
  const { TOSIM_ITEM_ID } = req.body;

  if (!TOSIM_ITEM_ID) {
    throw new ValidationException("Missing required parameters: TOSIM_ITEM_ID");
  }

  const result = await deleteOfficeSupplyItemModel(TOSIM_ITEM_ID, req);

  if (result.affectedRows === 0) {
    throw new NotFoundException("Item not found or already deleted");
  }

  return {
    message: "Office supply item deleted successfully",
    statusCode: 200,
  };
};

const updateOfficeSupply = async (req, res) => {
  const inputData = req.body; // Request body containing the update data

  const result = await updateOfficeSupplyItem(inputData, req);

  if (!result || result.length === 0) {
    throw new DatabaseException("Failed to update office supply item");
  }

  return {
    message: "Office supply item updated successfully",
    statusCode: 200,
    data: result[0],
  };
};

const postOfficeSupplicelistRequest = async (req, res) => {
  const requestData = req.body;
  console.log(requestData);
  const userDetails = req.user;
  const itemDetails = requestData?.TOSR_ITEMS_DETAILS;
  // Validate mandatory fields
  const requiredFields = [
    "TOSR_REQUEST_DATE",
    "TOSR_REQUESTED_BY",
    "TOSR_BUSINESS_ID",
    "TOSR_LOCATION_ID",
    "TOSR_ENTITY",
    "TOSR_FLOOR_ID",
  ];

  const business = await getBusiness(userDetails);
  const filterBusiness = business[0]?.filter(
    (item) => item.businessId == requestData.TOSR_BUSINESS_ID
  );

  if (
    (filterBusiness[0]?.business_code === BUSINESS.GCO ||
      filterBusiness[0]?.business_code === BUSINESS.GPC) &&
    !requestData?.TOSR_DEPARTMENT_ID
  ) {
    throw new ValidationException(
      "Department is mandatory for selected business."
    );
  }
  const missingFields = requiredFields.filter(
    (field) => requestData[field] === undefined || requestData[field] === null
  );

  if (missingFields.length > 0) {
    throw new ValidationException(`Missing required fields`);
  }
  if (!Array.isArray(itemDetails) || itemDetails.length === 0) {
    throw new ValidationException("Item Details is required!");
  }

  const itemRequiredFields = [
    "TOSR_CATEGORY_ID",
    "TOSR_ITEM_ID",
    "TOSR_QUANTITY",
    "TOSR_RATE",
    "TOSR_GST",
    "TOSR_AMOUNT",
  ];

  itemDetails.forEach((item, index) => {
    const missingItemFields = itemRequiredFields.filter(
      (field) =>
        item[field] === undefined || item[field] === null || item[field] === 0
    );

    if (missingItemFields.length > 0) {
      throw new ValidationException(`Please fill required fields in items`);
    }
  });
  const result = await OfficeSuppliesRequestAddORUpdateData(requestData, req);
  if (requestData?.TOSR_REQUEST_STATUS !== 5 && result[0]?.result === 1) {
    const rows = await getDetailsForVendor(result[0]?.Id);
    const vendorEmails = JSON.parse(rows[0]?.TOSR_VENDOR_INFORMATION);
    const to =
      requestData?.TOSR_REQUEST_STATUS === 2
        ? EMAIL?.APPROVER
        : requestData?.TOSR_REQUEST_STATUS === 3
        ? vendorEmails.map((row) => row.TOSR_VENDOR_EMAILID).filter(Boolean)
        : EMAIL?.CHECKER;

    const cc =
      requestData?.TOSR_REQUEST_STATUS === 4 ||
      requestData?.TOSR_REQUEST_STATUS === 6
        ? `${EMAIL?.CHECKER}, ${EMAIL?.APPROVER},${rows[0]?.requestedByEmail}`
        : "";
    const flag =
      requestData?.TOSR_REQUEST_STATUS === 2
        ? "approver"
        : requestData?.TOSR_REQUEST_STATUS === 3
        ? "vendor"
        : requestData?.TOSR_REQUEST_STATUS === 4 ||
          requestData?.TOSR_REQUEST_STATUS === 6
        ? "deliver"
        : "checker";

    const subject =
      requestData?.TOSR_REQUEST_STATUS === 3
        ? ` Ambit-New Office Supplies Request- Request ID : ${result[0]?.Id} `
        : requestData?.TOSR_REQUEST_STATUS === 4 ||
          requestData?.TOSR_REQUEST_STATUS === 6
        ? `Delivered - (${rows[0]?.business})New Office Supplies Request- Request ID : ${result[0]?.Id} `
        : `(${rows[0]?.business})New Office Supplies Request- Request ID : ${result[0]?.Id} `;

    const htmlForVendor = await OfficeSuppliesTemplate({ rows, flag });

    if (rows?.length > 0) {
      const payload = {
        to: to,
        subject: subject,
        content: htmlForVendor,
        is_file_upload: 0,
        cc: cc,
      };
      const resultSchduler = await insertScheduler(payload, userDetails, null);
    }
  }
  if (result[0]?.result === 0) {
    throw new ValidationException(result[0]?.message);
  }
  console.log(result[0].message);
  return {
    statusCode: 200,
    success: true,
    message: result[0].message || "Request Submitted Successfully",
    data: result,
    checker: EMAIL.CHECKER,
    approver: EMAIL.APPROVER,
  };
};

const getOfficeSupplieRequestGetData = async (req, res) => {
  const result = await getOfficeSupplieRequest(req);
  const userDetails = req.user;
  let isSecurityRole = false;

  if (!result) {
    throw new NotFoundException("No data found");
  }
  if (req.body.request_id) {
    if (
      result[0]?.TOSR_DELIVERY_DETAILS &&
      Array.isArray(result[0].TOSR_DELIVERY_DETAILS)
    ) {
      result[0].TOSR_DELIVERY_DETAILS = result[0].TOSR_DELIVERY_DETAILS.map(
        (delivery) => ({
          ...delivery,
          file_url: delivery.TOSR_CHALLAN_FILE
            ? `${process.env.PROTOCOL}://${req.get("host")}/OfficeSupplies/${
                delivery.TOSR_CHALLAN_FILE
              }`
            : null,
        })
      );
    }
    return {
      statusCode: 200,
      message: "Data fetched successfully",
      data: result,
      approver: EMAIL.APPROVER,
      checker: EMAIL.CHECKER,
    };
  }
  const vendors = await getVendorlists(userDetails);
  const enhancedResult = [];
  for (let i = 0; i < result.length; i++) {
    const item = result[i];
    let parsedVendors = [];
    const enhancedVendorInfo = [];

    parsedVendors = JSON.parse(item.TOSR_VENDOR_INFORMATION || "[]") || [];

    for (let j = 0; j < parsedVendors.length; j++) {
      const vendorItem = parsedVendors[j];
      const matchedVendor = vendors[0].find(
        (v) => v.VENDOR_ID === vendorItem.TOSR_VENDOR_ID
      );
      enhancedVendorInfo.push({
        ...vendorItem,
        VENDOR_NAME: matchedVendor ? matchedVendor.VENDOR_COMPANY : "Others",
      });
    }
    enhancedResult.push({
      ...item,
      TOSR_VENDOR_INFORMATION: enhancedVendorInfo,
    });
  }

  if (ROLE_ENUM.SECURITY === userDetails?.role_name) {
    isSecurityRole = true;
  }
  return {
    statusCode: 200,
    message: "Data fetched successfully",
    data: enhancedResult,
    approver: EMAIL.APPROVER,
    checker: EMAIL.CHECKER,
    isSecurityRole: isSecurityRole,
  };
};

const insertOrUpdateInventorydata = async (req, res, next) => {
  const result = await insertOrUpdateInventory(req);
  if (result.success) {
    return result;
  } else {
    throw new ValidationException(result.message);
  }
};

const getInventory = async (req, res, next) => {
  const stock_id = req.query ? req.query.id : null;
  const records = await getInventoryRecords(stock_id);
  if (records.length > 0) {
    return {
      statusCode: 200,
      success: true,
      message: "Inventory records retrieved successfully",
      data: records,
    };
  } else {
    throw new NotFoundException("No records found");
  }
};

function excelDateToJSDate(serial) {
  if (typeof serial !== "number") return null;
  const utc_days = Math.floor(serial - 25569); // Excel epoch offset
  const utc_value = utc_days * 86400; // convert to seconds
  const date = new Date(utc_value * 1000);
  console.log(date.toISOString().split("T")[0], "date");
  return date.toISOString().split("T")[0]; // YYYY-MM-DD
}

const bulkInsertInventory = async (req, res) => {
  const file = req.files[0];
  const userDetails = req.user;
  const MAX_SIZE = 5 * 1024 * 1024; // 5MB in bytes

  const fileExtension = path.extname(file.originalname).toLowerCase();
  if (
    fileExtension !== ".csv" &&
    fileExtension !== ".xlsx" &&
    fileExtension !== ".ods"
  ) {
    throw new ValidationException("Only .csv or .xlsx files are allowed.");
  }
  if (file && file.size > MAX_SIZE) {
    throw new ValidationException(
      "File size exceeds 5MB. Please upload a smaller file."
    );
  }
  const headersMapping = {
    "Employee Name": "empName",
    Entity: "entity",
    Business: "business",
    Department: "department",
    Location: "location",
    "Item Name": "item",
    "In Used Stock": "inUsedStock",
    "In Used Stock Date": "inUsedStockDate",
    Remark: "remark",
    Floor: "floor",
  };
  const workbook = xlsx.readFile(file.path);
  const sheetName = workbook.SheetNames[0];
  const sheetData = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);
  // const requiredFields = ["empName", "inUsedStock", "inUsedStockDate", "item"];
  const errors = [];
  const validRows = [];
  sheetData.forEach((row, idx) => {
    const mappedRow = {};
    for (const [header, field] of Object.entries(headersMapping)) {
      let value = row[header] ?? null;
      if (field === "inUsedStockDate") {
        value = excelDateToJSDate(value);
      }

      mappedRow[field] = value;
    }
    validRows.push(mappedRow);
  });

  if (errors.length > 0) {
    throw new ValidationException(`${errors.join("\n")}`);
  }
  const result = await BulkInventoryDetails(validRows, userDetails);
  console.log(result, "result");
  const summary = result.reduce(
    (acc, curr) => {
      if (curr.success) {
        acc.success++;
      } else {
        acc.failure++;
        if (curr.result) {
          acc.logs.push(curr.result);
        }
      }

      acc.total++;
      return acc;
    },
    { success: 0, failure: 0, total: 0, logs: [] }
  );

  console.log(summary, "summy");
  if (summary.success === 0) {
    return {
      message: `Bulk upload failed. None of the ${summary.total} records were uploaded. Please check the error log.`,
      totalRecords: summary.total,
      inserted: summary.success,
      sheetData: sheetData,
      logs: summary.logs,
    };
  } else if (summary.failure === 0) {
    return {
      message: `Bulk upload completed successfully. All ${summary.total} records were uploaded.`,
      totalRecords: summary.total,
      inserted: summary.success,
      sheetData: sheetData,
    };
  } else {
    return {
      message: `Bulk upload completed with issues. ${summary.success} records uploaded successfully, ${summary.failure} records failed. Please check the error log.`,
      totalRecords: summary.total,
      inserted: summary.success,
      sheetData: sheetData,
      logs: summary.logs,
    };
  }
};
const deleteInventorydata = async (req, res, next) => {
  const result = await deleteInventoryRecords(req);
  console.log(result, "result");

  return { message: result[0].result, statusCode: 200 };
};

const deleteOfficeSupplyReq = async (req, res) => {
  const result = await deleteOfficeSupplyRequest(req);
  if ((result.affectedRows = 1)) {
    return {
      message: "Office Supply Request Deleted Successfully",
      statusCode: 200,
      data: result,
    };
  } else
    throw new NotFoundException(
      "Office Supply Request not deleted Successfully"
    );
};
const ApprovalStatus = async (req, res) => {
  const decryptData = decrypt(req.query.data);
  if (!decryptData.id) {
    throw new ValidationException("Request ID Required");
  }
  const result = await approveStatus(decryptData);

  const rows = await getDetailsForVendor(decryptData.id);
  const vendorEmails = JSON.parse(rows[0]?.TOSR_VENDOR_INFORMATION);
  const to = vendorEmails
    ?.map((row) => row.TOSR_VENDOR_EMAILID)
    .filter(Boolean);
  const flag = "vendor";
  const htmlForVendor = await OfficeSuppliesTemplate({ rows, flag });

  const isApproved = decryptData.type === APPROVE_TYPE.APPROVED ? true : false;
  const resultMessage = result[0]?.message;
  const isAlreadySubmitted = resultMessage === APPROVE_TYPE.ALREADY_SUBMIT;

  console.log(vendorEmails, "vendorEmails");
  if (vendorEmails?.length > 0 && !isAlreadySubmitted && isApproved) {
    const payload = {
      to: to?.join(","),
      subject: ` Ambit-New Office Supplies Request: Request ID : ${decryptData.id} `,
      content: htmlForVendor,
      is_file_upload: 0,
      cc: EMAIL?.CHECKER,
    };
    const userDetails = {
      user_id: 1367,
      companyId: 1,
    };
    await insertScheduler(payload, userDetails);
  }

  const html = generateHtmlTemplate(
    isAlreadySubmitted
      ? APPROVE_TYPE.SUBMIT_NOT_ALLOWED
      : isApproved
      ? APPROVE_TYPE.APPROVED_SUCCESS
      : APPROVE_TYPE.APPROVED_REJECT,
    isAlreadySubmitted ? APPROVE_TYPE.ALREADY_SUBMIT_MESSAGE : resultMessage,
    isAlreadySubmitted ? "⚠️" : isApproved ? "✔" : "✘",
    isAlreadySubmitted ? "#ffc107" : isApproved ? "#4caf50" : "#f44336"
  );
  return res.send(html);
};
const ApprovalStatus1 = async (req, res) => {
  const decryptData = decrypt(req.query.data);
  if (!decryptData.id) {
    throw new ValidationException("Request ID Required");
  }
  const result = await approveStatus(decryptData);

  const rows = await getDetailsForVendor(decryptData.id);
  const vendorEmails = JSON.parse(rows[0]?.TOSR_VENDOR_INFORMATION);

  const to = vendorEmails.map((row) => row.TOSR_VENDOR_EMAILID).filter(Boolean);

  const flag = "vendor";

  const htmlForVendor = await OfficeSuppliesTemplate({ rows, flag });

  const isApproved = decryptData.type === APPROVE_TYPE.APPROVED ? true : false;

  const resultMessage = result[0]?.message;

  const isAlreadySubmitted = resultMessage === APPROVE_TYPE.ALREADY_SUBMIT;

  if (vendorEmails?.length > 0 && !isAlreadySubmitted && isApproved) {
    const payload = {
      to: to?.join(","),
      subject: ` Ambit-New Office Supplies Request: Request ID : ${decryptData.id} `,
      content: htmlForVendor,
      is_file_upload: 0,
      cc: EMAIL?.CHECKER,
    };
    const userDetails = {
      user_id: 1367,
      companyId: 1,
    };
    await insertScheduler(payload, userDetails);
  }
  return result;
};

const getReports = async (req, res) => {
  const payload = req.body;
  const requiredFields = ["fromDate", "toDate"];

  const missingFields = requiredFields.filter(
    (field) => !payload[field] || payload[field] === ""
  );

  if (missingFields.length > 0) {
    throw new ValidationException(`Please fill all fields marked as *`);
  }
  const result = await getReport(payload);

  return result;
};
const addItems = async (req, res) => {
  const payload = req.body;
  const userDetails = req.user;
  const requiredFields = ["item"];

  const missingFields = requiredFields.filter(
    (field) => !payload[field] || payload[field] === ""
  );

  if (missingFields.length > 0) {
    throw new ValidationException(`Please fill all fields marked as *`);
  }
  const result = await addItem(payload, userDetails);
  if (result[0].result === ENUM_ITEM.EXIST) {
    throw new ValidationException(`${result[0].result}`);
  }
  console.log(result, "result");
  return result;
};

const checkStock = async (req, res) => {
  const payload = req.body;
  console.log(payload, "f");
  const result = await checkCurrentStock(payload);
  return result;
};
module.exports = {
  getOfficeSupplielist,
  addOfficeSupply,
  getOfficeSupplyItemsList,
  deleteOfficeSupplyItem,
  updateOfficeSupply,
  postOfficeSupplicelistRequest,
  getOfficeSupplieRequestGetData,
  insertOrUpdateInventorydata,
  getInventory,
  deleteInventorydata,
  deleteOfficeSupplyReq,
  ApprovalStatus,
  getReports,
  ApprovalStatus1,
  addItems,
  bulkInsertInventory,
  checkStock,
};
