const { mysqlPool, createSQLServerConnection } = require("../../config/db");
const { generateTemplateMum } = require("../../templates/AMC/MumAdmin");
const { generateTemplateLease } = require("../../templates/AMC/officeLease");
const {
  generateTemplate,
} = require("../../templates/CourierService/AWBReminderTemplate");
const { PettyCashEmail, EMAIL } = require("../../enum/officeSupply");
const {
  PettyCashEmailApproval,
  PettyCashEmailApproval1,
  PettyCashRejectEmailApproval,
  VoucherMailUserApproval,
  VoucherMailAdminApproval,
  VoucherMailReject,
} = require("../../templates/PettyCash/PettyCashAdminApproval");
const logger = require("../../utils/logger");
const { normalizeDate } = require("../../utils/dateValidation");
const database = require("../../src/models/BaseModel");
const bcrypt = require("bcryptjs");
const { generateTemplateContract } = require("../../templates/AMC/contract");
require("dotenv").config();
const XLSX = require("xlsx");
const fs = require("fs");
const path = require("path");
const moment = require("moment");
const {
  InventoryTemplate,
} = require("../../templates/OfficeSupplies/InventoryTemplate");
const { EMAILAMC } = require("../../enum/amc");
const { EMAILPETTY } = require("../../enum/pettyCash");

async function fetchAndSyncData() {
  let hrmsDb, adminDb;
  try {
    hrmsDb = await createSQLServerConnection();
    adminDb = await mysqlPool.getConnection();

    logger.info("Fetching data from HRMS...");
    const employeeDataResult = await hrmsDb.query(`
              select EmployeeCode as user_id , EmployeeName as full_name,Department , subDepartment AS Sub_Department,grade,EmailId AS email,ReportingManagerCode AS RM_EmpID,designation from [dbo].[EmployeeDetails]     
                 `);

    const employeeData = employeeDataResult.recordset || [];
    logger.info(`Fetched ${employeeData.length} records from HRMS.`);

    const lookupQueries = {
      companies: "SELECT company_name, company_id FROM tblcompanyregistration;",
      businesses: "SELECT businessName, businessId FROM tblbusiness;",
      departments: "SELECT department_desc, dept_code FROM tbldepartmentmast;",
      subDepartments:
        "SELECT subDepartmentDesc, subDeptId FROM tblsubdepartmentmast;",
      designations: "SELECT dm_name, dm_id FROM tbldesignationmaster;",
    };

    const lookupData = {};
    for (const [key, query] of Object.entries(lookupQueries)) {
      lookupData[key] = (await adminDb.query(query))[0] || [];
    }

    const mappings = {
      companyMap: Object.fromEntries(
        lookupData.companies.map((c) => [c.company_name, c.company_id])
      ),
      businessMap: Object.fromEntries(
        lookupData.businesses.map((b) => [b.businessName, b.businessId])
      ),
      departmentMap: Object.fromEntries(
        lookupData.departments.map((d) => [d.department_desc, d.dept_code])
      ),
      subDepartmentMap: Object.fromEntries(
        lookupData.subDepartments.map((sd) => [
          sd.subDepartmentDesc,
          sd.subDeptId,
        ])
      ),
      designationMap: Object.fromEntries(
        lookupData.designations.map((d) => [d.dm_name, d.dm_id])
      ),
    };

    const batchSize = 500;
    const hashPass = bcrypt.hashSync(process.env.DEFAULT_PASSWORD, 12);

    for (let i = 0; i < employeeData.length; i += batchSize) {
      const batch = employeeData.slice(i, i + batchSize);
      logger.info(`Processing batch ${i / batchSize + 1}...`);

      const connection = await adminDb;
      try {
        await connection.beginTransaction();

        const combinedData = [];
        for (const emp of batch) {
          // Insert or retrieve company ID
          let company_id = mappings.companyMap[emp.Company];
          if (!company_id) {
            company_id = await insertIfNotExist(
              "tblcompanyregistration",
              "company_name",
              emp.Company,
              "company_id",
              adminDb
            );
            mappings.companyMap[emp.Company] = company_id; // Update the mapping
          }

          // Insert or retrieve business ID
          let businessId = mappings.businessMap[emp.business];
          if (!businessId) {
            businessId = await insertIfNotExist(
              "tblbusiness",
              "businessName",
              emp.business,
              "businessId",
              adminDb
            );
            mappings.businessMap[emp.business] = businessId; // Update the mapping
          }

          // Insert or retrieve department ID
          let department = mappings.departmentMap[emp.Department];
          if (!department) {
            department = await insertIfNotExist(
              "tbldepartmentmast",
              "department_desc",
              emp.Department,
              "dept_code",
              adminDb
            );
            mappings.departmentMap[emp.Department] = department; // Update the mapping
          }

          // Insert or retrieve sub-department ID
          let subDepartment = mappings.subDepartmentMap[emp.Sub_Department];
          if (!subDepartment) {
            subDepartment = await insertIfNotExist(
              "tblsubdepartmentmast",
              "subDepartmentDesc",
              emp.Sub_Department,
              "subDeptId",
              adminDb
            );
            mappings.subDepartmentMap[emp.Sub_Department] = subDepartment; // Update the mapping
          }

          // Insert or retrieve designation ID
          let designation = mappings.designationMap[emp.designation];
          if (!designation) {
            designation = await insertIfNotExist(
              "tbldesignationmaster",
              "dm_name",
              emp.designation,
              "dm_id",
              adminDb
            );
            mappings.designationMap[emp.designation] = designation; // Update the mapping
          }
          combinedData.push([
            emp.user_id,
            emp.full_name,
            emp.email,
            hashPass,
            1, // status
            normalizeDate(emp.DOJ),
            normalizeDate(emp.DOB),
            normalizeDate(emp.LWD),
            emp.Grade || null,
            null, // Gender
            emp.RM_EmpID || null,
            company_id,
            businessId,
            department,
            subDepartment,
            designation,
            1310, // created_by
            0, // is_individual
            1, // is_email_verified
            1, // is_admin_approval
            2, // role_id
            new Date(), // created_at
          ]);
        }

        await connection.query(
          `
                    INSERT INTO tblregisterusers (
                        user_id, full_name, email, password, status, DOJ, DOB, LWD, Grade, 
                        Gender, RM_EmpID, company_id, businessId, department, Sub_Department, 
                        designation, created_by, is_individual, is_email_verified, is_admin_approval, 
                        role_id, created_at
                    ) VALUES ? 
                    ON DUPLICATE KEY UPDATE 
                        full_name = VALUES(full_name),
                        email = VALUES(email),
                        password = VALUES(password),
                        status = VALUES(status),
                        DOJ = VALUES(DOJ),
                        DOB = VALUES(DOB),
                        LWD = VALUES(LWD),
                        Grade = VALUES(Grade),
                        Gender = VALUES(Gender),
                        RM_EmpID = VALUES(RM_EmpID),
                        company_id = VALUES(company_id),
                        businessId = VALUES(businessId),
                        department = VALUES(department),
                        Sub_Department = VALUES(Sub_Department),
                        designation = VALUES(designation),
                        created_by = VALUES(created_by),
                        is_individual = VALUES(is_individual),
                        is_email_verified = VALUES(is_email_verified),
                        is_admin_approval = VALUES(is_admin_approval),
                        role_id = VALUES(role_id),
                        created_at = VALUES(created_at);
                `,
          [combinedData]
        );

        await connection.commit();
        logger.info(`Batch ${i / batchSize + 1} committed successfully.`);
      } catch (batchError) {
        await connection.rollback();
        logger.error(
          `Error in batch ${i / batchSize + 1}: ${batchError.message}`
        );
      } finally {
        connection.release();
      }
    }

    logger.info("Sync process completed successfully.");
  } catch (error) {
    console.log(error.message, "error.stack);");
    logger.error(`Error during sync: ${error.message}`);
  } finally {
    if (hrmsDb) await hrmsDb.close();
    if (adminDb) adminDb.release();
  }
}
async function insertIfNotExist(table, column, value, idColumn, adminDb) {
  if (!value || value.trim() === "") return null;
  try {
    const [result] = await adminDb.query(
      `INSERT INTO ${table} (${column}) VALUES (?) 
               ON DUPLICATE KEY UPDATE ${idColumn} = ${idColumn};`,
      [value]
    );
    if (result.insertId > 0) {
      return result.insertId;
    } else {
      const [rows] = await adminDb.query(
        `SELECT ${idColumn} FROM ${table} WHERE ${column} = ?;`,
        [value]
      );
      if (rows.length > 0) {
        return rows[0][idColumn];
      } else {
        throw new Error(`Failed to insert or retrieve ${value} from ${table}`);
      }
    }
  } catch (error) {
    logger.error(
      `Error in insertIfNotExist for ${value} in ${table}: ${error.message}`
    );
    throw error;
  }
}
async function travelOlaUberReminderJob() {
  const rows = await database.queryOne(
    "CALL ambit_travel_ola_uber_get_reminder_count()"
  );
  if (rows.length > 0) {
    for (const row of rows) {
      await database.query(
        "CALL ambit_insert_update_ola_Uber_summary_mail(?,?,?,?,?)",
        [null, 1, null, row.summary_id, null]
      );
    }
  }
}

async function courierAWBNoReminderJob() {
  const rows = await database.queryOne(
    "CALL ambit_get_missing_awb_records(?)",
    [1]
  );
  const html = generateTemplate(rows);
  return database.queryOne(
    "CALL ambit_insert_scheduler_details(?,?,?,?,?,?,?,?,?,?)",
    [
      1,
      "sonu.kumar@cylsys.com",
      "Request for AWB Number Update",
      html,
      1,
      null,
      null,
      null,
      0,
      1,
    ]
  );
}
async function AMCReminderJob() {
  const admin = await database.queryOne("CALL ambit_amc_reminder_counts(?)", [
    "Admin",
  ]);
  const office = await database.queryOne("CALL ambit_amc_reminder_counts(?)", [
    "OfficeLease",
  ]);
  console.log(office, "office");
  const contracts = await database.queryOne(
    "CALL ambit_amc_reminder_counts(?)",
    ["contract"]
  );
  console.log(contracts, "contracts");

  // -------------------- Admin (AMC) --------------------
  if (admin.length > 0) {
    const grouped = admin.reduce((acc, record) => {
      if (!acc[record.ReminderMonth]) {
        acc[record.ReminderMonth] = [];
      }
      acc[record.ReminderMonth].push(record);
      return acc;
    }, {});

    for (const [month, records] of Object.entries(grouped)) {
      let recipientEmail;
      if (month == 1) {
        recipientEmail = EMAILAMC.ONE;
      } else if (month == 2) {
        recipientEmail = EMAILAMC.TWO;
      } else if (month == 3) {
        recipientEmail = EMAILAMC.THREE;
      }

      if (recipientEmail) {
        await processAndInsertScheduler(
          records,
          recipientEmail,
          "Reminder: Upcoming AMC Expiry Notification",
          generateTemplateMum(records)
        );
      }
    }
  }

  // -------------------- Lease --------------------
  if (office.length > 0) {
    const grouped = office.reduce((acc, record) => {
      if (!acc[record.ReminderMonth]) {
        acc[record.ReminderMonth] = [];
      }
      acc[record.ReminderMonth].push(record);
      return acc;
    }, {});

    for (const [month, records] of Object.entries(grouped)) {
      let recipientEmail;
      if (month == 1) {
        recipientEmail = EMAILAMC.ONE;
      } else if (month == 2) {
        recipientEmail = EMAILAMC.TWO;
      } else if (month == 3) {
        recipientEmail = EMAILAMC.THREE;
      } else if (month == 6) {
        recipientEmail = EMAILAMC.THREE;
      } else if (month == 12) {
        recipientEmail = EMAILAMC.THREE;
      }

      if (recipientEmail) {
        await processAndInsertScheduler(
          records,
          recipientEmail,
          "Reminder: Upcoming Lease Expiry Notification",
          generateTemplateLease(records)
        );
      }
    }
  }

  // -------------------- Contracts --------------------
  if (contracts.length > 0) {
    const grouped = contracts.reduce((acc, record) => {
      if (!acc[record.ReminderMonth]) {
        acc[record.ReminderMonth] = [];
      }
      acc[record.ReminderMonth].push(record);
      return acc;
    }, {});

    for (const [month, records] of Object.entries(grouped)) {
      let recipientEmail;
      if (month == 1) {
        recipientEmail = EMAILAMC.ONE;
      } else if (month == 2) {
        recipientEmail = EMAILAMC.TWO;
      } else if (month == 3) {
        recipientEmail = EMAILAMC.THREE;
      }

      if (recipientEmail) {
        await processAndInsertScheduler(
          records,
          recipientEmail,
          "Reminder: Upcoming Contract Expiry Notification",
          generateTemplateContract(records)
        );
      }
    }
  }
}

// async function PettyCashAdmin() {
//   const adminData = await database.query("CALL get_all_petty_cash_details()");

//   if (adminData && adminData.length > 0) {
//     await processAndInsertScheduler(
//       adminData,
//       PettyCashEmail,
//       "Weekly PettyCash Approval Summary",
//       PettyCashAdminApproval(adminData)
//     );
//   }
// }

async function processAndInsertScheduler(data, to, subject, htmlContent) {
  if (data.length > 0) {
    return database.queryOne(
      "CALL ambit_insert_scheduler_details(?,?,?,?,?,?,?,?,?,?)",
      [1, to, subject, htmlContent, 1, null, null, null, 0, null]
    );
  }
}

async function GetPettyCashMinBalanceReminder() {
  const mappedData = await database.queryOne(
    "CALL ambit_petty_cash_get_mapping_record()"
  );
  const emailRecord = await database.queryOne(
    "CALL get_all_email_record_petty_cash()"
  );

  const alertData = await database.queryOne("CALL get_alert_petty_cash()");

  const matchedApprovedEmail = emailRecord.filter(
    (record) =>
      record.Status === "Open" &&
      record["1st_approval_status"] === "Approved" &&
      (record["2nd_approval_status"] === "Pending" ||
        record["2nd_approval_status"] === "-")
  );

  const IsOpen = emailRecord.filter(
    (record) =>
      record.Status === "Open" &&
      record["1st_approval_status"] === "Approved" &&
      record["2nd_approval_status"] === "Approved"
  );

  const IsReject = emailRecord.filter(
    (record) =>
      record.Status === "Open" &&
      record["1st_approval_status"] === "Raised Query"
  );

  const IsReject2 = emailRecord.filter(
    (record) =>
      record.Status === "Open" &&
      record["1st_approval_status"] === "Approved" &&
      record["2nd_approval_status"] === "Raised Query"
  );
  function formatDateToYMD(dateStr) {
    if (!dateStr) return null;
    const [day, month, year] = dateStr.split("-");
    return `${year}-${month}-${day}`;
  }

  const tempDir = "attachmentsEmails/";

  if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir);
  if (matchedApprovedEmail?.length > 0) {
    for (let i = 0; i < matchedApprovedEmail.length; i++) {
      const mappedItem = matchedApprovedEmail[i];
      const matchedMappedItem = alertData.find(
        (item) => item.CompanyId === matchedApprovedEmail[i].Company_Id
      );

      const mappedDataByCompany = mappedData.find(
        (item) => item.company_id === matchedApprovedEmail[i].Company_Id
      );

      const formattedDate = formatDateToYMD(mappedItem["Mail_sent"]);
      const records = await database.queryOne(
        "CALL ambit_petty_cash_balance_alert_details(?,?,?)",
        [mappedItem.Company_Id, 6, formattedDate]
      );

      const worksheet = XLSX.utils.json_to_sheet(records);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Vouchers");
      const fileName = `voucher_${Date.now()}.xlsx`;
      const filePath = path.join(tempDir, fileName);
      const fileType = "xlsx";
      XLSX.writeFile(workbook, filePath);
      console.log(mappedItem, "mappedDataByCompany");
      const data = {
        ToEmail: mappedDataByCompany.too,
        Company: mappedDataByCompany.company_name,
        Department: mappedDataByCompany.department,
        Requested_Amount: mappedDataByCompany.reqAmount,
        CompanyId: mappedDataByCompany.company_id,
        total_available_balance: mappedDataByCompany.total_available_balance,
        lastRefillAmount: mappedDataByCompany.lastRefillAmount,
        lastRefillDate: mappedDataByCompany.lastRefillDate,
        level1: mappedDataByCompany.level1,
        level1Date: mappedItem["1st_approval_date"],
        remark: mappedItem["Remark"],
      };

      const htmlContent = PettyCashEmailApproval1(data);

      await database.queryOne(
        "CALL ambit_insert_scheduler_details(?,?,?,?,?,?,?,?,?,?)",
        [
          1,
          matchedMappedItem?.ToEmail_2,
          `Petty Cash Request for ${mappedDataByCompany.company_name}`,
          htmlContent,
          1,
          fileName,
          fileType,
          filePath,
          1,
          matchedMappedItem.CC_Email,
        ]
      );
      insertEmailRecord1(matchedMappedItem);
    }
  } else {
    for (let i = 0; i < mappedData.length; i++) {
      const mappedItem = mappedData[i];
      if (
        IsOpen.some((item) => item.Company_Id === mappedItem.company_id) ||
        IsReject.some((item) => item.Company_Id === mappedItem.company_id) ||
        IsReject2.some((item) => item.Company_Id === mappedItem.company_id)
      ) {
        continue;
      }
      const ResendRemark =
        emailRecord.find(
          (item) =>
            item.Company_Id === mappedItem.company_id && item.Status === "Open"
        )?.Remark || null;

      const htmlContent = PettyCashEmailApproval(mappedItem, ResendRemark);
      const today = new Date().toISOString().split("T")[0];
      const records = await database.queryOne(
        "CALL ambit_petty_cash_balance_alert_details(?,?,?)",
        [mappedItem.company_id, 6, today]
      );

      const worksheet = XLSX.utils.json_to_sheet(records);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Vouchers");
      const fileName = `voucher_${Date.now()}.xlsx`;
      const filePath = path.join(tempDir, fileName);
      const fileType = "xlsx";
      XLSX.writeFile(workbook, filePath);

      await database.queryOne(
        "CALL ambit_insert_scheduler_details(?,?,?,?,?,?,?,?,?,?)",
        [
          1,
          mappedItem.to,
          `Petty Cash Request for ${mappedItem.company_name}`,
          htmlContent,
          1,
          fileName,
          fileType,
          filePath,
          1,
          mappedItem.cc,
        ]
      );
      insertEmailRecord(mappedItem);
    }
  }

  // if (activeEmailRemarks) {
  //   const matchedRemarkItem = alertData.find(
  //     item => activeEmailRemarks.includes(item.CompanyId)
  //   );

  //   const htmlContent = PettyCashRejectEmailApproval(matchedRemarkItem)
  //   database.queryOne(
  //     "CALL ambit_insert_scheduler_details(?,?,?,?,?,?,?,?,?,?)",
  //     [1, matchedRemarkItem?.ToEmail, "Notification for petty cash amount", htmlContent, 1, null, null, null, 0, matchedRemarkItem.CC_Email]
  //   );
  // }
}

async function insertEmailRecord(data) {
  return database.queryOne(
    "CALL ambit_insert_mail_record_petty_cash(?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    [
      "INSERT",
      null,
      data.company_id,
      data.departmentId,
      data.reqAmount,
      "0",
      "",
      "",
      "",
      "1",
    ]
  );
}

async function insertEmailRecord1(data) {
  return database.queryOne(
    "CALL ambit_petty_cash_update_mail_record(?, ?, ?)",
    ["UPDATE5", data.CompanyId, null]
  );
}

async function PettyCashUserApproval() {
  const fetchData = async (type) => {
    const [rows] = await database.query(
      "CALL ambit_petty_cash_get_all_vouchers(?, ?)",
      [type, 2]
    );
    const normalized =
      Array.isArray(rows) && Array.isArray(rows[0]) ? rows[0] : rows;
    return normalized || [];
  };

  const Conveyance = await fetchData(1);
  const Cafeteria = await fetchData(2);
  const Repair = await fetchData(3);
  const Mobile = await fetchData(4);
  const Meeting = await fetchData(5);
  const Others = await fetchData(6);

  // ✅ Combine all data
  const allData = [
    ...Conveyance,
    ...Cafeteria,
    ...Repair,
    ...Mobile,
    ...Meeting,
    ...Others,
  ];

  // ✅ Group by user_id regardless of duplicates
  const groupedByUser = {};

  allData.forEach((row) => {
    const userId = row.user_id;
    const createdBy = row["Created By"];
    const voucherId = row["Voucher Type Id"];
    const groupKey = `${userId}|${voucherId}|${createdBy}`;
    if (!groupedByUser[groupKey]) {
      groupedByUser[groupKey] = [];
    }
    groupedByUser[groupKey].push(row);
  });

  const tempDir = "attachmentsEmails/";
  if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir);

  // ✅ Send mail to all users who have any voucher
  for (const groupKey in groupedByUser) {
    const userRecords = groupedByUser[groupKey];
    const htmlContent = VoucherMailUserApproval(userRecords);
    const email = userRecords[0]?.Email || null;

    const allowedColumns = [
      "Voucher ID",
      "Voucher Type",
      "Expense_Date",
      "User Name",
      "Company Details",
      "User Department",
      "Travel Mode",
      "Travel Details",
      "Amount",
      "Remark",
      "Status",
      "Created By",
      "Voucher Date",
    ];

    const filteredRecords = userRecords.map((record) => {
      const filtered = {};
      allowedColumns.forEach((col) => {
        filtered[col] = record[col];
      });
      return filtered;
    });

    const worksheet = XLSX.utils.json_to_sheet(filteredRecords);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Vouchers");
    const fileName = `voucher_${Date.now()}.xlsx`;
    const filePath = path.join(tempDir, fileName);
    const fileType = "xlsx";
    XLSX.writeFile(workbook, filePath);
    //const ccEmail = userRecords[0]?.Created_by_Email || null;

    await database.queryOne(
      "CALL ambit_insert_scheduler_details(?,?,?,?,?,?,?,?,?,?)",
      [
        1,
        email,
        "Petty cash voucher for user approval",
        htmlContent,
        1,
        fileName,
        fileType,
        filePath,
        1,
        null,
      ]
    );
  }
}

async function PettyCashAdminApproval() {
  // STEP 1: Fetch vouchers by type
  const fetchData = async (type) => {
    const [rows] = await database.query(
      "CALL ambit_petty_cash_get_all_vouchers(?, ?)",
      [type, 3]
    );
    const normalized =
      Array.isArray(rows) && Array.isArray(rows[0]) ? rows[0] : rows;
    return normalized || [];
  };

  const Conveyance = await fetchData(1);
  const Cafeteria = await fetchData(2);
  const Repair = await fetchData(3);
  const Mobile = await fetchData(4);
  const Meeting = await fetchData(5);
  const Others = await fetchData(6);

  // STEP 2: Merge all records
  const allData = [
    ...Conveyance,
    ...Cafeteria,
    ...Repair,
    ...Mobile,
    ...Meeting,
    ...Others,
  ];

  // STEP 3: Group all vouchers by user_id (single or multiple)
  const groupedByUser = {};

  allData.forEach((row) => {
    // const userId = row.user_id;
    // const createdBy = row["Created By"];
    const voucherId = row["Voucher Type Id"];
    // const groupKey = `${userId}|${voucherId}|${createdBy}`;
    const groupKey = `${voucherId}`;
    if (!groupedByUser[groupKey]) {
      groupedByUser[groupKey] = [];
    }
    groupedByUser[groupKey].push(row);
  });

  const tempDir = "attachmentsEmails/";
  if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir);

  // STEP 4: Send one email per user (whether 1 or many vouchers)
  for (const groupKey in groupedByUser) {
    const userRecords = groupedByUser[groupKey];
    const htmlContent = VoucherMailAdminApproval(userRecords);

    const allowedColumns = [
      "Voucher ID",
      "Voucher Type",
      "Expense_Date",
      "User Name",
      "Company Details",
      "User Department",
      "Travel Mode",
      "Travel Details",
      "Amount",
      "Remark",
      "Status",
      "Created By",
      "Voucher Date",
    ];

    const filteredRecords = userRecords.map((record) => {
      const filtered = {};
      allowedColumns.forEach((col) => {
        filtered[col] = record[col];
      });
      return filtered;
    });

    const worksheet = XLSX.utils.json_to_sheet(filteredRecords);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Vouchers");
    const fileName = `voucher_${Date.now()}.xlsx`;
    const filePath = path.join(tempDir, fileName);
    const fileType = "xlsx";

    XLSX.writeFile(workbook, filePath);
    // Use email from first record (assumed to be consistent)
    const toEmail = EMAILPETTY.ONE;
    await database.queryOne(
      "CALL ambit_insert_scheduler_details(?,?,?,?,?,?,?,?,?,?)",
      [
        1,
        toEmail,
        "Petty cash voucher for Admin approval",
        htmlContent,
        1,
        fileName,
        fileType,
        filePath,
        1,
        null,
      ]
    );
  }
}

async function PettyCashRejectMail() {
  const fetchData = async (type) => {
    const [rows] = await database.query(
      "CALL ambit_petty_cash_get_all_vouchers(?, ?)",
      [type, 7]
    );
    const normalized =
      Array.isArray(rows) && Array.isArray(rows[0]) ? rows[0] : rows;
    return normalized || [];
  };

  const Conveyance = await fetchData(1);
  const Cafeteria = await fetchData(2);
  const Repair = await fetchData(3);
  const Mobile = await fetchData(4);
  const Meeting = await fetchData(5);
  const Others = await fetchData(6);

  // ✅ Combine all data
  const allData = [
    ...Conveyance,
    ...Cafeteria,
    ...Repair,
    ...Mobile,
    ...Meeting,
    ...Others,
  ];

  // ✅ Group by user_id regardless of duplicates
  const groupedByUser = {};

  allData.forEach((row) => {
    const userId = row.user_id;
    const createdBy = row["Created By"];
    const voucherId = row["Voucher Type Id"];
    const groupKey = `${userId}|${voucherId}|${createdBy}`;
    if (!groupedByUser[groupKey]) {
      groupedByUser[groupKey] = [];
    }
    groupedByUser[groupKey].push(row);
  });

  // ✅ Send mail to all users who have any voucher
  for (const groupKey in groupedByUser) {
    const userRecords = groupedByUser[groupKey];
    const htmlContent = VoucherMailReject(userRecords);
    //const email = userRecords[0]?.Email || null;
    const email = userRecords[0]?.Created_by_Email || null;

    await database.queryOne(
      "CALL ambit_insert_scheduler_details(?,?,?,?,?,?,?,?,?,?)",
      [
        1,
        email,
        "Petty cash reject vouchers",
        htmlContent,
        1,
        null,
        null,
        null,
        0,
        null,
      ]
    );
  }
}

const inventoryReminder = async () => {
  const record = await database.queryOne(
    "CALL ambit_office_supplies_check_inventory_records()"
  );
  if (record.length > 0) {
    const template = InventoryTemplate(record);
    await database.queryOne(
      "CALL ambit_insert_scheduler_details(?,?,?,?,?,?,?,?,?,?)",
      [
        1,
        EMAIL.CHECKER,
        "Notification: Inventory Records Awaiting Update",
        template,
        1,
        null,
        null,
        null,
        0,
        EMAIL.APPROVER,
      ]
    );
  }
};
module.exports = {
  fetchAndSyncData,
  travelOlaUberReminderJob,
  courierAWBNoReminderJob,
  AMCReminderJob,
  //PettyCashAdmin,
  GetPettyCashMinBalanceReminder,
  PettyCashUserApproval,
  PettyCashAdminApproval,
  PettyCashRejectMail,
  inventoryReminder,
};
