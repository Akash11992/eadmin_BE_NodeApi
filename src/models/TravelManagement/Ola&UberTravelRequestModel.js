const ValidationException = require("../../../exceptions/validationException");
const { decrypt } = require("../../../utils/encryption");
const database = require("../BaseModel");

const OlaUberBulkData = async (
  vendor_name,
  company_name,
  from_date,
  to_date,
  files,
  mergedData,
  userDetails
) => {
  const record = mergedData.length;
  files = files[0];
  let successRecord = 0;
  let failureRecord = 0;
  const { user_id } = userDetails;

  const query = `CALL sp_insertOlafileSummaryUpload(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`;

  const attachment_id_details = await database.query(query, [
    user_id,
    vendor_name,
    company_name,
    files.originalname,
    from_date,
    to_date,
    record,
    failureRecord,
    successRecord,
    files.mimetype,
    files.path,
    JSON.stringify(mergedData),
    1,
    "c",
    user_id,
  ]);
  const attach_id = attachment_id_details[0][0]?.result;

  if (vendor_name === "1") {
    for (const row of mergedData) {
      const values = [
        attach_id,
        user_id,
        row.Txn_Time,
        row.Txn_Type,
        row.Booking_Id,
        row.Pickup_State,
        row.Amount_Payable,
        row.Amount_Collected,
        row.Actual_Amount,
        row.Total_Base_Bill,
        row.Total_GST,
        row.Commission_Invoice_No,
        row.Commission_Amount,
        row.Commission_Taxable_Amount,
        row.Commission_Base_Bill,
        row.Commission_CGST,
        row.Commission_SGST,
        row.Commission_UTGST,
        row.Commission_IGST,
        row.Commission_Discount,
        row.Operator_Invoice_No,
        row.Driver_Amount,
        row.Driver_Taxable_Amount,
        row.Driver_Base_Bill,
        row.Driver_CGST,
        row.Driver_SGST,
        row.Driver_UTGST,
        row.Driver_IGST,
        row.Driver_Discount,
        row.Driver_Name,
        row.Operator_State,
        row.Insurance_Fee,
        row.Insurance_Fee_Waiver,
        row.Insurance_Invoice_No,
        row.Employee_Name,
        row.Employee_Phone_No,
        row.Employee_Gender,
        row.Employee_Group_Name,
        row.Trip_Start_Time,
        row.Trip_Stop_Time,
        row.Billed_Trip_Duration,
        row.Trip_Distance,
        row.Pickup_Location,
        row.Drop_Location,
        row.Waypoints_Location,
        row.Is_Budget_Override,
        row.City,
        row.Cab_Details,
        row.Ride_Reason,
        row.Ride_Comment,
        row.Expense_Code,
        row.Manager_Name,
        row.Manager_Email_Address,
        row.Employee_Code,
        row.Employee_Band,
        row.Employee_Cost_Center,
        row.Employee_Designation,
        row.Employee_Base_Location,
        row.Custom_Field_1,
        row.Custom_Field_2,
        row.Custom_Field_3,
        row.Custom_Field_4,
        row.Custom_Field_5,
        row.OLA_GSTIN_No,
        row["Client's_GSTIN_No"],
        row.Ola_SAC_Code,
        row.Date_of_Invoice,
      ];
      const query2 = `
        CALL sp_insertOlaTripBookings(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,'c',1,?,NOW());`;
      await database.query(query2, values);
    }
  } else {
    for (const row of mergedData) {
      const values = [
        attach_id,
        user_id,
        row.tripeats_id,
        row.transaction_timestamp_utc,
        row.request_date_utc,
        row.request_time_utc,
        row.request_date_local,
        row.request_time_local,
        row.dropoff_date_utc,
        row.dropoff_time_utc,
        row.dropoff_date_local,
        row.dropoff_time_local,
        row.request_timezone_offset_from_utc,
        row.first_name,
        row.last_name,
        row.email,
        row.employee_id,
        row.service,
        row.city,
        row.distance_mi,
        row.duration_min,
        row.pickup_address,
        row.dropoff_address,
        row.expense_code,
        row.expense_memo,
        row.invoices,
        row.program,
        row.group,
        row.payment_method,
        row.transaction_type,
        row.fare_in_local_currency_excl_taxes,
        row.taxes_in_local_currency,
        row.tip_in_local_currency,
        row.transaction_amount_in_local_currency_incl_taxes,
        row.local_currency_code,
        row.fare_in_inr_excl_taxes,
        row.taxes_in_inr,
        row.tip_in_inr,
        row.transaction_amount_in_inr_incl_taxes,
        row.estimated_service_and_technology_fee_incl_taxes_if_any_in_inr,
        row.invoice_number,
        row.deductions_in_local_currency,
        row.network_transaction_id,
        row.isgrouporder,
        row.fulfilment_type,
        row.country,
        row.cancellation_type,
        row.uber_chargeslocal_currency,
        row.uber_promotionsdiscounts_local_currency,
        row.uber_charges_cgstlocal_currency,
        row.uber_charges_sgstlocal_currency,
        row.uber_charges_igstlocal_currency,
        row.total_taxes_on_uber_chargeslocal_currency,
        row.total_uber_chargeslocal_currency,
        row.partner_chargeslocal_currency,
        row.partner_charges_cgstlocal_currency,
        row.partner_charges_sgstlocal_currency,
        row.partner_charges_igstlocal_currency,
        row.total_taxes_on_partner_chargeslocal_currency,
        row.total_partner_chargeslocal_currency,
        row.tip_local_currency,
        row.other_chargeslocal_currency,
        row.total_chargeslocal_currency,
        row.membership_savingslocal_currency,
        row.uber_charges_invoice_,
        row.uber_charges_invoice_date,
        row.uber_charges_invoice_link,
        row.uber_charges_invoice_file_name,
        row.partner_charges_invoice_,
        row.partner_charges_invoice_date,
        row.partner_charges_invoice_link,
        row.partner_charges_invoice_file_name,
        row.partner_tax_id,
        row.partner_name,
        row.partner_address_and_postal_code,
        row.bv_heading_1,
        row.bw_heading_2,
        row.bx_heading_3,
        row.by_heading_4,
        row.bz_heading_5,
        row.ca_heading_6,
        row.cb_heading_7,
        row.cc_heading_8,
      ];

      const query2 = `
        CALL sp_insertUberTripBookings(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`;
      await database.query(query2, values);
    }
  }
  return attachment_id_details[0][0].message;
};

const getOlaLogFileSummaryData = async (
  company_name,
  from_date,
  to_date,
  vendor_ids,
  report_type
) => {
  const allResults = [];

  for (const vendor_id of vendor_ids) {
    const result = await database.queryOne(
      "CALL sp_getOlaUberLogFileSummaryByID(?,?,?,?,?)",
      [company_name, from_date, to_date, vendor_id, report_type]
    );
    allResults.push(result);
  }

  return allResults;
};

const getUberPaymentSummaryData = async (payload) => {
  const { company_name, from_date, to_date, vendor_id, report_type } = payload;
  const vendorIds = Array.isArray(vendor_id) ? vendor_id.join(",") : vendor_id;

  return database.queryOne("CALL sp_getUberPaymentReport(?,?,?,?,?,?)", [
    vendorIds,
    "Payment",
    company_name,
    report_type,
    from_date,
    to_date,
  ]);
};

const getOlatripBookingsData = async () => {
  return database.queryOne("CALL sp_getOlaTripBookings()");
};

const getOlalogData = async (moduleType, user_id) => {
  return database.queryOne("CALL sp_getOlafileSummaryUploadSSS(?,?)", [
    moduleType,
    user_id,
  ]);
};
const deleteolafilelogData = async (attachment_id, user_id) => {
  if (!attachment_id) {
    throw new ValidationException(
      "ID is required for deleting ola file log request"
    );
  }

  return database.queryOne("CALL sp_deleteOlafilelogSummary(?,?)", [
    attachment_id,
    user_id,
  ]);
};
const getOlaUberMailMapping = async (payload, userDetails) => {
  const { report_type, vendor_id, company_name } = payload;
  const { role_name, user_id } = userDetails;
  const p_vendor_id = vendor_id ? vendor_id : null;
  return database.queryOne("CALL ambit_get_ola_uber_summary(?,?,?,?,?)", [
    p_vendor_id,
    company_name || null,
    report_type || null,
    role_name,
    user_id,
  ]);
};

const getMappedId = async (payload) => {
  const { report_type, vendor_id, company_name } = payload;
  return database.queryOne("CALL ambit_ola_summary_get_mapped_id(?, ?, ?)", [
    report_type,
    vendor_id,
    company_name,
  ]);
};

const insertOlaUberSummaryMail = async (payload, user_id) => {
  const { scheduler_id, id, summary_id, total_amount_ola, total_amount_uber } =
    payload;
  if (summary_id && summary_id.length > 0) {
    const results = [];
    for (const s_id of summary_id) {
      const sum_id = s_id["Report ID"];
      console.log(sum_id, "sum");
      const result = await database.query(
        "CALL ambit_insert_update_ola_Uber_summary_mail(?,?,?,?,?,?)",
        [scheduler_id, user_id, id, sum_id, total_amount_ola, total_amount_uber]
      );
      results.push(result[0]);
    }
    return results;
  } else {
    return database.queryOne(
      "CALL ambit_insert_update_ola_Uber_summary_mail(?,?,?,?,?,?)",
      [
        scheduler_id,
        user_id,
        id,
        summary_id,
        total_amount_ola,
        total_amount_uber,
      ]
    );
  }
};

const hodApproval = async (payload) => {
  const { status, id, remark, created_by } = payload;
  const decrytid = await decrypt(id);
  const decryptUser = await decrypt(created_by);
  return database.queryOne("CALL ambit_olaUbersummary_hod_approval(?,?,?,?)", [
    status,
    decrytid,
    remark,
    decryptUser,
  ]);
};
module.exports = {
  OlaUberBulkData,
  getOlaLogFileSummaryData,
  getOlatripBookingsData,
  getOlalogData,
  deleteolafilelogData,
  getUberPaymentSummaryData,
  getOlaUberMailMapping,
  getMappedId,
  insertOlaUberSummaryMail,
  hodApproval,
};
