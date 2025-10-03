const { EMAIL } = require("../../../enum/officeSupply");
const { ROLE_ENUM } = require("../../../enum/userRole");
const database = require("../BaseModel");
const moment = require("moment");
const { getBusiness } = require("../SettingModule/companyRegistration");
const {
  adminhelpdeskDropdown,
} = require("../AdminHelpdesk/adminHelpdeskModel");

const getOfficeSupplieDropdown = (data) => {
  const query = "Call AMBIT_OFFICE_SUPPLY_DROPDOWN(?, ?, ?,?,?)";
  const params = [
    data.company_id || null,
    data.type,
    data.category_id || null,
    data.c_item_id || null,
    data.floor_id || null
  ];

  return database.queryOne(query, params);
};

const addOfficeSupplyItem = (data, req) => {
  const userDetails = req.user;
  const query =
    "CALL SP_AMBIT_OFFICE_SUPPLY_ITEM_MASTER_ADD_DATA(?, ?, ?, ?, ?, ?,?,?)";
  const params = [
    userDetails.companyId,
    data.category_id,
    data.item_id,
    data.rate,
    data.item_description,
    userDetails.user_id,
    data.gst,
    data.totalAmount,
  ];
  return database.query(query, params);
};

const getOfficeSupplyItems = (data) => {
  const query = "CALL SP_GET_OFFICE_SUPPLY_ITEMS(?, ?, ?)";
  const params = [
    data.company_id || null, // Use `null` if no company_id is provided
    data.category_id || null, // Use `null` if no category_id is provided
    data.item_id || null, // Use `null` if no item_id is provided
  ];
  return database.queryOne(query, params);
};

const deleteOfficeSupplyItemModel = async (itemId, req) => {
  const userDetails = req.user;
  const query = "CALL sp_delete_office_supply_item(?, ?)";
  const params = [itemId, userDetails.user_id];

  return database.query(query, params);
};

const updateOfficeSupplyItem = async (data, req) => {
  const userDetails = req.user; // Decode JWT to get the user details
  console.log(data.totalAmount, "totalAmount in update function");
  const query =
    "CALL SP_AMBIT_OFFICE_SUPPLY_ITEM_MASTER_UPDATE_DATA(?, ?, ?, ?, ?, ?,?,?)";

  const params = [
    data.item_id, // Item ID to update
    data.category_id, // Category ID
    data.c_item_id, // Sub-category or related item ID
    data.rate, // Item rate
    data.item_description, // Item description
    userDetails.user_id, // Modifier's user ID
    data.gst, // GST percentage
    data.totalAmount, // Total amount after GST
  ];

  return database.query(query, params);
};

const OfficeSuppliesRequestAddORUpdateData = async (requestData, req) => {
  const userDetails = req.user;
  const sql = `CALL sp_manage_office_supply_request(?,?,?,?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`;
  const values = [
    requestData.TOSR_REQUEST_ID || null,
    userDetails.companyId,
    requestData.TOSR_REQUEST_DATE,
    requestData.TOSR_REQUESTED_BY,
    requestData.TOSR_DEPARTMENT_ID || null,
    requestData.TOSR_LOCATION_ID || null,
    requestData.TOSR_FLOOR_ID || null,
    requestData.TOSR_PRIORITY || null,
    requestData.TOSR_APPROVER_STATUS || null,
    requestData.TOSR_APPROVER_BY || null,
    requestData.TOSR_APPROVER_DATE || null,
    requestData.TOSR_ATTECHEMENT_ID || null,
    userDetails.user_id,
    JSON.stringify(requestData.TOSR_ITEMS_DETAILS || null), // Convert JSON array to string
    JSON.stringify(requestData.TOSR_VENDOR_INFORMATION || null),
    requestData.TOSR_REQUEST_STATUS,
    requestData.TOSR_BUSINESS_ID || null,
    requestData.TOSR_ENTITY || null,
    JSON.stringify(requestData.TOSR_DELIVERY_DETAILS) || null,
  ];
  return database.queryOne(sql, values);
};

const getOfficeSupplieRequest = async (req) => {
  const {
    request_id,
    department,
    category,
    item_name,
    status,
    business,
    fromDate,
    endDate,
    requestStatus,
  } = req.body;

  const userDetails = req.user;
  let create_by = null;
  let requested_status = "";

  if (
    userDetails?.role_name === ROLE_ENUM.ADMIN ||
    userDetails?.role_name === ROLE_ENUM.SECURITY
  ) {
    create_by = null;
  } else {
    create_by = userDetails.user_id;
  }

  if (userDetails?.role_name === ROLE_ENUM.SECURITY) {
    requested_status = "3,4,6";
  } else {
    requested_status = "";
  }

  const formattedDate = fromDate ? moment(fromDate).format("YYYY-MM-DD") : null;
  const formattedDate2 = endDate ? moment(endDate).format("YYYY-MM-DD") : null;
  console.log(formattedDate, "formattedDate");
  const query =
    "CALL AMBIT_OFFICE_SUPPLY_REQUEST_GET_DATA_BY_ID(?, ?, ?, ?, ?,?,?,?,?,?)";
  return database.queryOne(query, [
    request_id || null, // Use null if undefined
    department || null,
    category || null,
    item_name || null,
    status || null,
    create_by,
    business || null,
    formattedDate || null,
    formattedDate2 || null,
    requested_status || requestStatus || null, // Use null if undefined
  ]);
};

const insertOrUpdateInventory = async (req) => {
  const userDetails = req.user;
  const {
    stock_id,
    employee_id,
    department_id,
    office_location_id,
    floor_id,
    category_id,
    item_id,
    current_stock,
    in_used_stock,
    item_description,
    business_id,
    entity_id,
  } = req.body;
  console.log(entity_id, "entity");
  const floorIds = JSON.stringify(floor_id);
  console.log(floorIds, "floorIds");
  const sql = `CALL sp_insert_and_update_inventory_management(?,?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,?)`;
  const values = [
    stock_id || null,
    employee_id,
    department_id,
    office_location_id,
    floorIds,
    category_id,
    item_id,
    current_stock,
    in_used_stock,
    item_description,
    userDetails.user_id,
    entity_id,
    business_id,
  ];

  const rows = await database.query(sql, values);

  if (rows.length > 0) {
    const data = rows[0][0];

    return {
      success: true,
      message: data.message || "Inventory Created successfully",
      data,
    };
  }

  return { success: false, message: "No data returned from the procedure" };
};

const BulkInventoryDetails = async (sheetData, userDetails) => {
  const results = [];
  console.log("object", sheetData);
  for (let i = 0; i < sheetData?.length; i++) {
    const row = sheetData[i];
    const sql = `CALL sp_insert_and_update_inventory_management_bulk(?,?,?,?,?,?,?,?,?,?,?)`;
    const value = [
      row["empName"] || null,
      row["entity"] || null,
      row["business"] || null,
      row["department"] || null,
      row["location"] || null,
      row["item"] || null,
      row["inUsedStock"] || null,
      row["remark"] || null,
      userDetails.user_id,
      row["inUsedStockDate"] || null,
      row["floor"] || null,
    ];
    const rows = await database.query(sql, value);
    const data = rows[0][0];
    if (data?.success === 1) {
      results.push({
        row: i + 2,
        success: true,
        message: data.message,
      });
    } else {
      results.push({
        row: i + 2,
        success: false,
        message: data.message,
        result: rows[1][0],
      });
    }
  }
  return results;
};
const getInventoryRecords = async (stock_id) => {
  console.log(stock_id, "bu");
  const sql = `CALL sp_get_inventory_records(?)`;
  const values = [stock_id || null];
  return database.queryOne(sql, values);
};
const deleteInventoryRecords = async (req) => {
  const sql = `CALL sp_delete_inventory_management(?,?)`;
  const values = [req.body.stock_id, req.user.user_id];
  return database.queryOne(sql, values);
};

const deleteOfficeSupplyRequest = async (req) => {
  return database.query("CALL sp_delete_office_supply_request(?,?)", [
    req.body.request_id,
    req.user.user_id,
  ]);
};

const approveStatus = async (decryptData) => {
  console.log(decryptData, "de");
  return database.queryOne("CALL AMBIT_OFFICE_SUPPLY_APPROVE_DETAILS(?,?,?)", [
    decryptData.type,
    decryptData.id,
    decryptData.remark,
  ]);
};
const getReport = async (payload) => {
  const { fromDate, toDate, category, itemName } = payload;
  return database.queryOne("CALL ambit_get_office_supply_report(?,?,?,?)", [
    fromDate,
    toDate,
    category || null,
    itemName || null,
  ]);
};

const addItem = async (payload, userDetails) => {
  const { categoryId, item, category } = payload;
  console.log(payload, "f");
  return database.queryOne("CALL ambit_office_supply_add_Item(?,?,?,?,?)", [
    categoryId || null,
    category || null,
    item || null,
    userDetails.user_id,
    userDetails.companyId,
  ]);
};

const getDetailsForVendor = (id) => {
  return database.queryOne(
    "CALL ambit_office_supply_get_details_for_vendor(?)",
    [id]
  );
};

const checkCurrentStock = (payload) => {
  const { entity, category, item } = payload;
  return database.queryOne("CALL Ambit_office_supply_check_stock(?,?,?)", [
    entity,
    category,
    item,
  ]);
};
module.exports = {
  getOfficeSupplieDropdown,
  addOfficeSupplyItem,
  getOfficeSupplyItems,
  deleteOfficeSupplyItemModel,
  updateOfficeSupplyItem, // Export the new update function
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
};
