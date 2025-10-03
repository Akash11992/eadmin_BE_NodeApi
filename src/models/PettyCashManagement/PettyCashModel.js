const database = require("../BaseModel");

const insertVoucherPettyCash = (payload, userDetails) => {
  const { voucherType, status, voucherData, id, createdBy } = payload;
  console.log(id, "id");
  const query = "CALL ambit_petty_cash_insert_update_vouchars(?, ?, ?, ?, ?,?)";
  return database.queryOne(query, [
    userDetails.user_id,
    voucherType,
    status,
    voucherData,
    id || null,
    createdBy,
  ]);
};
const emailConveyanceAcceptReject = (refId, status, remark, voucherType) => {
  const query =
    "CALL Ambit_Email_Voucher_Creation_Accept_Reject_sp(?, ?, ?, ?)";
  return database.queryOne(query, [refId, status, remark || null, voucherType]);
};

const balanceSummaryPettyCash = (payload) => {
  // The stored procedure expects a JSON array, not an object with summaryData key
  const expenseArray = payload.summaryData || payload;
  const query = "CALL sp_add_expense_to_company_balance(?)";
  return database.queryOne(query, [JSON.stringify(expenseArray)]);
};

const getBalanceSummaryPettyCash = () => {
  const query = "CALL sp_get_company_balance_summary()";
  return database.query(query);
};

const getVoucherPettyCash = async (payload, userDetails) => {
  const {
    voucherType,
    status,
    company,
    fromDate,
    toDate,
    createdBy,
    voucherId,
  } = payload;
  const type = Array.isArray(voucherType) ? voucherType.join(",") : voucherType;

  const query = "CALL ambit_petty_cash_get_vouchers(?,?,?,?,?,?,?,?,?,?)";
  return database.queryOne(query, [
    type || null,
    status || null,
    company || null,
    fromDate || null,
    toDate || null,
    userDetails.user_id,
    userDetails.user_id,
    userDetails.role_name,
    createdBy || null,
    voucherId || null,
  ]);
};

const getPettyCashMappingRecord = () => {
  const query = "CALL ambit_petty_cash_get_mapping_record()";
  return database.queryOne(query);
};

// const updateVoucherPettyCash = async (voucherData) => {
//   try {
//     const {
//       id,
//       voucher_no,
//       company_id,
//       voucher_data,
//       voucher_type,
//       created_by,
//       created_date,
//       is_active,
//       action,
//     } = voucherData;
//     const query = `CALL sp_update_voucher_pettycash(?, ?, ?, ?, ?, ?, ?, ?, ?)`;
//     await mysqlPool.query(query, [
//       id,
//       voucher_no,
//       company_id,
//       JSON.stringify(voucher_data),
//       voucher_type,
//       created_by,
//       created_date,
//       is_active,
//       action,
//     ]);
//     return {
//       success: true,
//       statusCode: 200,
//       message: "Voucher updated successfully",
//     };
//   } catch (error) {
//     console.error("Error updating voucher:", error);
//     return {
//       success: false,
//       statusCode: 500,
//       message: "Database Error",
//       error: error.message,
//     };
//   }
// };

const deleteVoucherPettyCash = async (payload, userDetails) => {
  const { voucherType, id } = payload;
  const query = "CALL ambit_petty_cash_delete_records(?,?,?)";
  return database.queryOne(query, [id, userDetails.user_id, voucherType]);
};

const updateBalanceSummry = async (payload, userDetails) => {
  const { companyName, amount } = payload;
  const query = "CALL sp_update_company_balance_by_name(?,?,?)";
  return database.queryOne(query, [companyName, amount, userDetails.user_id]);
};

const emailRecord = async () => {
  return database.queryOne("CALL get_all_email_record_petty_cash()");
};

const getDashboardData = async (payload) => {
  const { companyId, month, year, type } = payload;
  const query = "CALL sp_get_petty_cash_dashboard_ByMonthYear(?,?,?,?)";
  return database.query(query, [companyId, month, year, type]);
};
// const insertSendVoucherPettyCash = async (
//   voucherData,
//   companyId,
//   voucher_type,
//   createmysqlPooly,
//   createdDate,
//   isActive,
//   action
// ) => {
//   try {
//     const query =
//       "CALL sp_insert_approval_voucher_pettycash(?, ?, ?, ?, ?, ?, ?)";
//     const [rows] = await mysqlPool.query(query, [
//       JSON.stringify(voucherData),
//       companyId,
//       voucher_type,
//       createmysqlPooly,
//       createdDate,
//       isActive,
//       action,
//     ]);
//     const insertedVoucherData = rows[0] || [];
//     return {
//       success: true,
//       statusCode: 200,
//       message: "Vouchers inserted successfully",
//       data: insertedVoucherData,
//     };
//   } catch (error) {
//     console.error("Error inserting vouchers:", error);
//     return {
//       success: false,
//       statusCode: 500,
//       message: "Database Error",
//       error: error.message,
//     };
//   }
// };

const getPettyCashDropdown = async (type) => {
  const query = "CALL ambit_petty_cash_all_dropdown(?)";
  return database.queryOne(query, [type]);
};

const approveAdminApprovalPettyCash = (refId, refType, status, remark) => {
  console.log(refId, refType, status, remark);
  const query = "CALL ambit_petty_cash_admin_approval_via_email(?, ?, ?, ?)";
  return database.queryOne(query, [refId, refType, status, remark || null]);
};

const alertPettyCash = (payload, user_details) => {
  const {
    action,
    apc_id,
    company_id,
    buss_id,
    dept_id,
    min_bal,
    req_amt,
    to,
    too,
    cc,
    createdBy,
    lastModifiedBy,
    to3,
  } = payload;
  const p_apc_business_id = buss_id ? buss_id : null;
  const p_apc_dept_id = dept_id ? dept_id : null;
  const p_apc_lst_modified_by = lastModifiedBy ? lastModifiedBy : null;
  const p_apc_id = apc_id ? apc_id : null;
  const query =
    "CALL ambit_insert_petty_cash_alert(?, ?, ?, ?,?, ?, ?, ?,?, ?, ?, ?,?)";
  return database.queryOne(query, [
    action,
    p_apc_id,
    company_id,
    p_apc_business_id,
    p_apc_dept_id,
    min_bal,
    req_amt,
    to,
    too,
    cc,
    user_details.user_id,
    user_details.user_id,
    to3,
  ]);
};

const getAllAlertPettyCash = () => {
  const query = "CALL get_alert_petty_cash()";
  return database.query(query);
};

const insertEmailRecord = (payload) => {
  const {
    action,
    id,
    company_id,
    dept_id,
    amount,
    Iapproval,
    IIapproval,
    remark,
    date,
    status,
  } = payload;
  const p_Iapproval = Iapproval ? Iapproval : null;
  const p_apc_dept_id = dept_id ? dept_id : null;
  const p_IIapproval = IIapproval ? IIapproval : null;
  const p_remark = remark ? remark : null;
  const p_status = status ? status : null;
  const query =
    "CALL ambit_insert_mail_record_petty_cash(?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
  return database.queryOne(query, [
    action,
    id,
    company_id,
    p_apc_dept_id,
    amount,
    p_Iapproval,
    p_IIapproval,
    p_remark,
    date,
    p_status,
  ]);
};

const updateEmailRecord = (payload) => {
  const { action, companyId, remark } = payload;
  const p_remark = remark ? remark : null;

  const query = "CALL ambit_petty_cash_update_mail_record(?, ?, ?)";

  return database.queryOne(query, [action, companyId, p_remark]);
};

const getAllEmailPettyCashAlert = () => {
  const query = "CALL get_all_email_record_petty_cash()";
  return database.query(query);
};

const accountVoucherApprovalPettyCash = (refId, refType, status, remark) => {
  const query = "CALL ambit_petty_cash_account_voucher_approval(?, ?, ?, ?)";
  return database.queryOne(query, [refId, refType, status, remark || null]);
};

const addCompanyPettyCash = (payload, user_details) => {
  const query = "CALL ambit_petty_cash_add_company(?, ?, ?)";
  return database.queryOne(query, [
    payload.companyId,
    payload.openingBalance,
    user_details.user_id,
  ]);
};
module.exports = {
  insertVoucherPettyCash,
  balanceSummaryPettyCash,
  getVoucherPettyCash,
  // updateVoucherPettyCash,
  deleteVoucherPettyCash,
  // // insertSendVoucherPettyCash,
  getPettyCashDropdown,
  getBalanceSummaryPettyCash,
  emailConveyanceAcceptReject,
  approveAdminApprovalPettyCash,
  alertPettyCash,
  getAllAlertPettyCash,
  insertEmailRecord,
  getAllEmailPettyCashAlert,
  updateEmailRecord,
  updateBalanceSummry,
  getDashboardData,
  accountVoucherApprovalPettyCash,
  addCompanyPettyCash,
  // updatePettyCashStatusById,
  // updatePettyCashVoucher,
  // getUniqueOfficeBoys,
  getPettyCashMappingRecord,
  emailRecord
};
