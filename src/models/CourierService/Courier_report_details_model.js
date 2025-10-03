const database = require("../BaseModel");

const CourierReportBulkData = async (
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

  const query = `CALL sp_insertCourierReportfileSummaryUpload(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`;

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

  const attach_id = attachment_id_details[0][0].result;

  for (const row of mergedData) {
    const values = [
      attach_id,
      user_id,
      row.CCUSTCODE,
      row.CCONTRACTID,
      row.CSERVICECENTER,
      row.CSTBCODE,
      row.CINVOICENBR,
      row.DINVDATE,
      row.CPRODCODE,
      row.CPRODTYPE,
      row.CAWBNO,
      row.CCRCRDREF,
      row.DBATCHDT,
      row.CORGAREA,
      row.CDSTAREA,
      row.NACTWGT,
      row.NCHRGWT,
      row.NPCS,
      row.NFREIGHT,
      row.NESSCHRG,
      row.NPESCHRG,
      row.NFSAMT,
      row.NCAFAMT,
      row.NADDISRCHG,
      row.NAWBFEES,
      row.NCOMVAL,
      row.NDCCHRG,
      row.NDGRCHGS,
      row.NDICHARGE,
      row.NDLCHARGE,
      row.NDLRETCHRG,
      row.NDOCCHRG,
      row.NDODAMT,
      row.NDVCHARGE,
      row.NECCCHGS,
      row.NELRSKCHGS,
      row.NFODCHRG,
      row.NGOGREENCHGS,
      row.NHVPCCHGS,
      row.NIDCCHGS,
      row.NMISCCHG1,
      row.NNEWRAS,
      row.NODACHRG,
      row.NOHSCHGS,
      row.NOWSPCHGS,
      row.NPCKCANCHG,
      row.NPKGCHARGE,
      row.NRESTDSTCHGS,
      row.NRISKHCHGS,
      row.NTDDCHRG,
      row.NVALCHGS,
      row.NTOPAYAMT,
      row.NTOTALAMT,
      row.CDESTPIN,
      row.NDECLVAL,
      row.NDBACHRG,
      row.NINTLVAS,
      row.OTP_CHARGE,
      1,
      user_id,
    ];
    const query2 = `CALL sp_insertCourierReportsDetails(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`;

   await database.query(query2, values);
    successRecord++;
  }
  return {
    success: true,
    message: `Data processing complete. Success: ${successRecord}, Failures: ${failureRecord}`,
  };
};
const getCourierReportLogFileSummaryData = (
  company_name,
  from_date,
  to_date,
  vendor_id,
  report_type
) => {
  return database.queryOne("CALL sp_getCourierReportsLogByIDMMMMM(?,?,?,?,?)", [
    company_name,
    from_date,
    to_date,
    vendor_id,
    report_type,
  ]);
};

const CourierReportUploadData = async (files, mergedData, userDetails) => {
  const { user_id, companyId } = userDetails;
  for (const row of mergedData) {
    const values = [
      companyId,
      user_id,
      row.emp_code,
      row.shipping_date,
      row.delivery_date,
      row.delivery_time,
      row.consignee_name,
      row.consignee_company_name,
      row.Air_way_bill_no || null,
      row.Pincode,
      row.consignee_mobile_no,
      row.internal_courier_slip_no,
      row.courier_Account_code,
      row.recipient_name,
      row.return_courier_airway_bill_no,
      row.courier_co_name,
      row.official_or_personal,
      row.type_of_courier,
      row.reason,
      row.intl_dom_loc,
      row.courier_weight,
      row.courier_type,
      row.courier_status,
      row.description,
      user_id,
      "Yes",
    ];

    const query = `
            CALL ambit_outward_courier_insert_sp_bulk(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?);
        `;
    await database.query(query, values);
  }
};
const InwardCourierReportUploadData = async (
  files,
  mergedData,
  userDetails
) => {
  const { user_id, companyId } = userDetails;
  for (const row of mergedData) {
    const values = [
      companyId,
      row.empId,
      row.shipper_name,
      row.department,
      row.shipping_date,
      row.time,
      row.consigneeName,
      row.consignee_company_name,
      row.pincode,
      row.location,
      row.mobile_no,
      row.courier_co_name,
      row.type_of_parcel,
      row.courier_type,
      row.return_courier_airway_bill_no || null,
      row.reverse_pickup_tokenno,
      row.received_name,
      row.received_by,
      row.consignment_no,
      row.no_of_letters,
      row.discription,
      user_id,
      "Yes",
    ];

    const query = `
            CALL AMBIT_INSERT_INWARD_COURIER_SERVICE_SP(?,?,?, ?,?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
        `;
    return database.query(query, values);
  }
};

module.exports = {
  CourierReportBulkData,
  getCourierReportLogFileSummaryData,
  CourierReportUploadData,
  InwardCourierReportUploadData,
};
