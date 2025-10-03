const { APPROVE_TYPE } = require("../../../enum/officeSupply");
const { REJECT_LOW_BALANCE_EMAIL } = require("../../../enum/pettyCash");
const ValidationException = require("../../../exceptions/validationException");
const {
  generateHtmlTemplate,
} = require("../../../templates/EmailApproval/emailApprovalTemplate");
const {
  EmailBalanceSummaryafterApproval,
  rejectEmailApproval,
} = require("../../../templates/PettyCash/PettyCashAdminApproval");
const { decrypt } = require("../../../utils/encryption");
const voucherModel = require("../../models/PettyCashManagement/PettyCashModel");
const { insertScheduler } = require("../../models/Scheduler/scheduleModel");

const insertVoucherPettyCash = async (req, res) => {
  const payload = req.body;
  const { voucherType, createdBy } = payload;
  console.log(payload, "payload");
  const userDetails = req.user;
  if (!voucherType || !createdBy) {
    throw new ValidationException("Please Fill Mandatory fields.");
  }
  const result = await voucherModel.insertVoucherPettyCash(
    payload,
    userDetails
  );
  return result;
};

const conveyanceApproveVoucher = async (req, res) => {
  const decryptData = decrypt(req.query.q);
  const refs = decryptData?.refs;
  if (!refs) throw new ValidationException("refs is Required.");

  try {
    const pairs = refs.split(",").map((item) => {
      const [refId, voucherType] = item.split(":");
      return { refId, voucherType: parseInt(voucherType) };
    });

    const messages = [];

    for (const { refId, voucherType } of pairs) {
      if (refId && voucherType) {
        const [result] = await voucherModel.emailConveyanceAcceptReject(
          refId,
          "Approve",
          null,
          voucherType
        );
        const message = result?.result;
        messages?.push(message);
      }
    }

    res.send(`
  <html>
    <head>
      <style>
        body {
          font-family: Arial, sans-serif;
          background-color: #f4f4f4;
          display: flex;
          justify-content: center;
          align-items: center;
          height: 100vh;
          margin: 0;
        }
        .card {
          background-color: #fff;
          padding: 30px;
          border-radius: 12px;
          box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
          text-align: center;
          min-width: 300px;
        }
        .card h3 {
          color: green;
          margin-bottom: 20px;
        }
        .card ul {
          list-style: none;
          padding: 0;
        }
        .card li {
          margin: 10px 0;
        }
      </style>
    </head>
    <body>
      <div class="card">
         <h3>${messages[0]}</h3>
      </div>
    </body>
  </html>
    `);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error occurred during approvals.");
  }
};

const conveyanceRejectVoucher = async (req, res) => {
  try {
    const { refs, remark } = req.body.data;

    if (!refs) {
      throw new ValidationException("refs is Required.");
    }

    const refArray = refs.split(",");
    const messages = [];
    for (const item of refArray) {
      const [refId, voucherType] = item.split(":");
      if (refId && voucherType) {
        const [result] = await voucherModel.emailConveyanceAcceptReject(
          refId,
          "Reject",
          remark,
          parseInt(voucherType)
        );
        const message = result?.result;
        messages?.push(message);
      }
    }
    return messages[0];
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error while rejecting vouchers.");
  }
};

const summaryBalancedataPettyCash = async (req, res) => {
  const payload = req.body;
  if (!payload) {
    throw new ValidationException("Voucher Type is Required.");
  }
  const result = await voucherModel.balanceSummaryPettyCash(payload);
  return result;
};

const getBalanceSummaryPettyCashData = async (req, res) => {
  const results = await voucherModel.getBalanceSummaryPettyCash();

  return {
    success: true,
    data: results[0], // first result set contains the table + total row
  };
};

const getVoucherPettyCash = async (req, res) => {
  const payload = req.body;
  const userDetails = req.user;
  const results = await voucherModel.getVoucherPettyCash(payload, userDetails);
  console.log(results);
  if (Array.isArray(results)) {
    for (let i = 0; i < results.length; i++) {
      results[i].Document_URL = results[i].Document
        ? `${process.env.PROTOCOL}://${req.get("host")}/PettyCashFile/${
            results[i].Document
          }`
        : null;
    }
  }
  return {
    success: true,
    data: results,
  };
};

// const updateVoucherPettyCash = async (req, res) => {
//   try {
//     const voucherData = req.body;

//     if (!voucherData.id) {
//       return res
//         .status(400)
//         .json({ success: false, statusCode: 400, message: "ID is required" });
//     }

//     if (
//       !voucherData.voucher_data ||
//       typeof voucherData.voucher_data !== "object"
//     ) {
//       return res.status(400).json({
//         success: false,
//         statusCode: 400,
//         message: "Voucher data must be a valid object",
//       });
//     }

//     const result = await voucherModel.updateVoucherPettyCash(voucherData);

//     res.status(result.statusCode).json(result);
//   } catch (error) {
//     console.error("Error updating voucher:", error);
//     res.status(500).json({
//       success: false,
//       statusCode: 500,
//       message: "Internal Server Error",
//       error: error.message,
//     });
//   }
// };

const deleteVoucherPettyCash = async (req, res) => {
  const payload = req.body;
  const userDetails = req.user;
  if (!payload.id || !payload.voucherType) {
    throw new ValidationException("ID is Required.");
  }
  const result = await voucherModel.deleteVoucherPettyCash(
    payload,
    userDetails
  );
  return result;
};
const updateBalanceTable = async (req, res) => {
  const payload = req.body;
  const userDetails = req.user;
  if (!payload.companyName || !payload.amount) {
    throw new ValidationException("Company is Required.");
  }
  const result = await voucherModel.updateBalanceSummry(payload, userDetails);
  return result;
};
// const getDashboardTable = async (req, res) => {
//   const payload = req.body;
//   if (!payload.companyId || !payload.month || !payload.year) {
//     throw new ValidationException("Company is Required.");
//   }
//   const result = await voucherModel.getDashboardData(
//     payload,
//   );
//   return result;
// };

const getDashboardTable = async (req, res) => {
  const payload = req.body;
  console.log(payload, "payload.............");
  const results = await voucherModel.getDashboardData(payload);
  console.log(results, "results..........");

  // if () {
  //    throw new ValidationException("Company is Required.");
  // }
  return {
    success: true,
    data: results,
  };
};

// const insertSendVoucherPettyCash = async (req, res) => {
//   try {
//     const { vouchers, company_id, voucher_type, created_by, created_date, is_active, action } = req.body;

//     if (!Array.isArray(vouchers) || vouchers.length === 0) {
//       return res.status(400).json({ success: false, statusCode: 400, message: "Invalid input data" });
//     }

//     const result = await voucherModel.insertSendVoucherPettyCash(
//       vouchers,
//       company_id,
//       voucher_type,
//       created_by,
//       created_date || new Date(),
//       is_active !== undefined ? is_active : 1,
//       action || "Insert"
//     );

//     res.status(result.statusCode).json(result);
//   } catch (error) {
//     console.error("Error inserting vouchers:", error);
//     res.status(500).json({ success: false, statusCode: 500, message: "Internal Server Error", error: error.message });
//   }
// };

const getPettyCashDropdown = async (req, res) => {
  const { type } = req.query;

  if (!type) {
    throw new ValidationException("Type is Required.");
  }

  const result = await voucherModel.getPettyCashDropdown(type);

  return { success: true, data: result };
};

// const conveyanceRejectVoucher = async (req, res) => {
// const { refId, remark } = req.query;

//   if (!refId || !remark) {
//     throw new ValidationException("refId and remark are required.");
//   }

//   await voucherModel.emailConveyanceAcceptReject(refId, 1, remark);
//   res.send("Voucher rejected with remarks.");
// };

const approveAdminApprovePettyCash = async (req, res) => {
  const decryptData = decrypt(req.query.q);
  const refs = decryptData?.refs;
  if (!refs) {
    throw new ValidationException("refs is Required.");
  }
  try {
    const pairs = refs.split(",").map((item) => {
      const [refId, refType] = item.split(":");
      return { refId, refType: parseInt(refType, 10) };
    });

    const messages = [];
    for (const { refId, refType } of pairs) {
      if (refId && refType) {
        const [result] = await voucherModel.approveAdminApprovalPettyCash(
          refId,
          refType,
          "approve",
          null
        );
        const message = result?.result;
        messages?.push(message);
      }
    }
    res.send(`
  <html>
    <head>
      <style>
        body {
          font-family: Arial, sans-serif;
          background-color: #f4f4f4;
          display: flex;
          justify-content: center;
          align-items: center;
          height: 100vh;
          margin: 0;
        }
        .card {
          background-color: #fff;
          padding: 30px;
          border-radius: 12px;
          box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
          text-align: center;
          min-width: 300px;
        }
        .card h3 {
          color: green;
          margin-bottom: 20px;
        }
        .card ul {
          list-style: none;
          padding: 0;
        }
        .card li {
          margin: 10px 0;
        }
      </style>
    </head>
    <body>
      <div class="card">
        <h3>${messages[0]}</h3>
      </div>
    </body>
  </html>
    `);
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .send("An error occurred while processing approvals.");
  }
};

const approveAdminRejectPettyCash = async (req, res) => {
  try {
    const { refs, remark } = req.body.data;
    if (!refs) {
      throw new ValidationException("refs is required.");
    }

    const refArray = refs.split(",");
    const messages = [];
    for (const item of refArray) {
      const [refId, refType] = item.split(":");

      if (refId && refType) {
        const [result] = await voucherModel.approveAdminApprovalPettyCash(
          refId,
          refType,
          "reject",
          remark
        );
        const message = result?.result;
        messages?.push(message);
      }
    }
    return messages[0];
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error while rejecting vouchers.");
  }
};

const approveAdminRaiseQueryPettyCash = async (req, res) => {
  try {
    const { refs, remark } = req.body.data;
    if (!refs) {
      throw new ValidationException("refs is required.");
    }

    const refArray = refs.split(",");
    const messages = [];
    for (const item of refArray) {
      const [refId, refType] = item.split(":");

      if (refId && refType) {
        const [result] = await voucherModel.approveAdminApprovalPettyCash(
          refId,
          refType,
          "query",
          remark
        );
        const message = result?.result;
        messages?.push(message);
      }
    }
    return messages[0];
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error while Raise a Query vouchers.");
  }
};

const accountVoucherPaymentPettyCash = async (req, res) => {
  const { refId, refType, remark } = req.body;
  if (!refId || !refType) {
    throw new ValidationException("Please fill Mandatory fields.");
  }
  await voucherModel.accountVoucherApprovalPettyCash(
    refId,
    refType,
    "payment",
    remark
  );
  return res.send("Vouchers payment done successfully.");
};

const alertPettyCash = async (req, res) => {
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
  } = req.body;
  const user_details = req.user;
  if (
    !action ||
    !company_id ||
    !min_bal ||
    !req_amt ||
    !to ||
    !too ||
    !cc ||
    !to3
  ) {
    throw new ValidationException("Please fill Mandatory fields.");
  }
  const payload = {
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
  };
  const result = await voucherModel.alertPettyCash(payload, user_details);
  return res.status(200).json(result);
};

const alertPettyCashDelete = async (req, res) => {
  const { action, apc_id, lastModifiedBy } = req.body;
  if (!action) {
    throw new ValidationException("Please fill Action fields.");
  }
  const payload = {
    action,
    apc_id,
    lastModifiedBy,
  };
  const result = await voucherModel.alertPettyCash(payload);
  return res.status(200).json(result);
};

const getAllAlertPettyCash = async (req, res) => {
  const results = await voucherModel.getAllAlertPettyCash();
  return {
    success: true,
    data: results[0],
  };
};

const insertEmailRecord = async (req, res) => {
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
  } = req.body;
  if (!company_id || !amount) {
    throw new ValidationException("Please fill Mandatory fields.");
  }
  const payload = {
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
  };
  const result = await voucherModel.insertEmailRecord(payload);
  return result;
};

const getAllEmailPettyCashAlert = async (req, res) => {
  const results = await voucherModel.getAllEmailPettyCashAlert();
  return {
    success: true,
    data: results[0],
  };
};

const updateEmailApproval1 = async (req, res) => {
  const { company_id } = req.params;
  const companyId = parseInt(company_id, 10);

  const payload = {
    action: "update",
    companyId,
  };
  await voucherModel.updateEmailRecord(payload);
  const result = {
    message: `Request successfully approved`,
  };
  const html = generateHtmlTemplate(
    APPROVE_TYPE.APPROVED_SUCCESS,
    result.message,
    "✔",
    "#4caf50"
  );
  res.send(html);
};

const rejectEmailApproval1 = async (req, res) => {
  const { company_id, remark } = req.query;

  const companyId = parseInt(company_id, 10);

  const emailRecords = await voucherModel.emailRecord();

  const getActiion = emailRecords.some(
    (record) =>
      record.Status === "Open" &&
      record.Company_Id === companyId &&
      record["1st_approval_status"] === "Approved"
  );

  const payload = {
    action: getActiion ? "reject-2" : "reject",
    companyId,
    remark,
  };

  const result = await voucherModel.updateEmailRecord(payload);

  if (result[0].status === 0) {
    const emailRecords1 = await voucherModel.emailRecord();

    const findDataById = emailRecords1.find(
      (record) => record.Status === "Open" && record.Company_Id === companyId
    );
    console.log(findDataById, "jhkhk");
    const html = rejectEmailApproval(findDataById);

    const payload = {
      to: REJECT_LOW_BALANCE_EMAIL.TO,
      subject: `Raised Query Notification – Petty Cash Request Approval (${findDataById.Company})`,
      content: html,
      is_file_upload: 0,
      cc: REJECT_LOW_BALANCE_EMAIL.TO,
    };

    const userDetails = {
      user_id: 1,
      companyId: 1,
    };

    await insertScheduler(payload, userDetails);
  }
  return result;
};

const updateEmailApproval2 = async (req, res) => {
  const { company_id } = req.params;
  const companyId = parseInt(company_id, 10);

  const payload = {
    action: "UPDATE1",
    companyId,
  };
  const result1 = await voucherModel.updateEmailRecord(payload);
  if (result1[0].status === 1) {
    const mappingRecords = await voucherModel.getPettyCashMappingRecord();
    const emailRecord = await voucherModel.emailRecord();

    const IsOpen = emailRecord.find(
      (record) =>
        record.Status === "Open" &&
        record["1st_approval_status"] === "Approved" &&
        record["2nd_approval_status"] === "Approved" &&
        record.Company_Id === result1[0].id
    );

    const recordByCompany = mappingRecords?.find(
      (item) => item.company_id === result1[0].id
    );

    const html = EmailBalanceSummaryafterApproval(recordByCompany, IsOpen);
    if (recordByCompany) {
      const payload = {
        to: recordByCompany.to3,
        subject: `Petty Cash Request for ${recordByCompany.company_name}`,
        content: html,
        is_file_upload: 0,
        cc: recordByCompany.cc,
      };
      const userDetails = {
        user_id: 1,
        companyId: 1,
      };
      await insertScheduler(payload, userDetails);
    }
  }
  const html = generateHtmlTemplate(
    APPROVE_TYPE.APPROVED_SUCCESS,
    `Request successfully approved`,
    "✔",
    "#4caf50"
  );
  res.send(html);
};

const updateEmailStatus = async (req, res) => {
  const { companyId } = req.body;

  const payload = {
    action: "UPDATE3",
    companyId,
  };
  const result = await voucherModel.updateEmailRecord(payload);
  return result;
};

const addCompany = async (req, res) => {
  const payload = req.body;
  const user_details = req.user;
  if (!payload.companyId || !payload.openingBalance) {
    throw new ValidationException("Please fill Mandatory fields.");
  }
  const result = await voucherModel.addCompanyPettyCash(payload, user_details);
  if (result[0].status === 0) {
    throw new ValidationException(result[0].result);
  }
  return result;
};

const resendEmail = async (req, res) => {
  const { company_id, remark, action } = req.body;
  const companyId = parseInt(company_id, 10);
  if (!company_id || !remark) {
    throw new ValidationException("Missing Required Field");
  }
  const payload = {
    action,
    companyId,
    remark,
  };
  const result = await voucherModel.updateEmailRecord(payload);
  return result;
};
module.exports = {
  getVoucherPettyCash,
  insertVoucherPettyCash,
  // updateVoucherPettyCash,
  deleteVoucherPettyCash,
  // insertSendVoucherPettyCash,
  getPettyCashDropdown,
  summaryBalancedataPettyCash,
  getBalanceSummaryPettyCashData,
  conveyanceApproveVoucher,
  conveyanceRejectVoucher,
  approveAdminApprovePettyCash,
  approveAdminRejectPettyCash,
  approveAdminRaiseQueryPettyCash,
  updateBalanceTable,
  getDashboardTable,
  alertPettyCash,
  getAllAlertPettyCash,
  alertPettyCashDelete,
  insertEmailRecord,
  getAllEmailPettyCashAlert,
  updateEmailApproval1,
  rejectEmailApproval1,
  updateEmailApproval2,
  updateEmailStatus,
  accountVoucherPaymentPettyCash,
  addCompany,
  resendEmail,
  // updatePettyCashStatus,
  // updatePettyCashVoucher,
  // getOfficeBoyDetails,
};
