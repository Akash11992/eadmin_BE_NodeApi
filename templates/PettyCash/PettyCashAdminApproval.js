const { encrypt } = require("../../utils/encryption");
require("dotenv").config();

const frontendUrl = process.env.FRONTEND_URL;
const backendUrl = process.env.BACKEND_URL;

const PettyCashAdminApproval = (data) => {
  const rows = data || [];

  return `<html>
    <head>
      <style>
        body {
          font-family: Arial, sans-serif;
          color: #333;
        }
        .header {
          background-color: rgb(236, 43, 29);
          color: #fff;
          padding: 15px;
          text-align: center;
        }
        .content {
          padding: 20px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 20px;
          font-size: 14px;
        }
        table, th, td {
          border: 1px solid #ccc;
        }
        th {
          background-color: #f2f2f2;
          font-weight: bold;
        }
        th, td {
          padding: 10px;
          text-align: left;
        }
        .btn {
          padding: 10px 20px;
          border-radius: 4px;
          color: #fff;
          text-decoration: none;
          font-size: 14px;
          margin: 10px 10px 0 0;
          display: inline-block;
        }
        .approve {
          background-color: #28a745;
        }
        .reject {
          background-color: #dc3545;
        }
        .footer {
          margin-top: 30px;
          font-size: 13px;
          color: #555;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h2>Weekly Petty Cash Approval Summary</h2>
      </div>
      <div class="content">
        <p>Dear Sir/Ma'am,</p>
        <p>Please find below the summary of petty cash vouchers approved in the last 7 days:</p>

        <table>
          <thead>
            <tr>
              <th>Voucher ID</th>
              <th>Voucher Type</th>
              <th>Date</th>
              <th>User Name</th>
              <th>Company Details</th>
              <th>User Department</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Created By</th>
              <th>Remark</th>
            </tr>
          </thead>
          <tbody>
            ${rows
              .map((item) => {
                const formattedDate = new Date(
                  item?.entry_date
                ).toLocaleDateString("en-GB");
                return `
                  <tr>
                    <td>${item?.ref_id}</td>
                    <td>${item?.category || ""}</td>
                    <td>${formattedDate || ""}</td>
                    <td>${item?.User_Name || ""}</td>
                    <td>${item?.company_details || ""}</td>
                    <td>${item?.user_details || ""}</td>
                    <td>₹${parseFloat(item?.amount || 0).toFixed(2)}</td>
                    <td>${item?.status || ""}</td>
                    <td>${item?.created_by || ""}</td>
                    <td>-</td>
                  </tr>`;
              })
              .join("")}
          </tbody>
        </table>

        <div style="margin-top: 20px;">
          <a href="https://yourdomain.com/api/petty-cash/approve-all" class="btn approve">Approve All</a>
          <a href="https://yourdomain.com/api/petty-cash/reject-all" class="btn reject">Reject All</a>
        </div>

        <div class="footer">
          <p><strong>Note:</strong> This is an auto-generated summary of petty cash approvals. Please take appropriate action.</p>
          <p>Regards,<br/>Ambit-Admin</p>
        </div>
      </div>
    </body>
  </html>`;
};

const PettyCashEmailApproval = (data, ResendRemark) => {
  const rows = data || [];

  return `<html>
    <head>
      <style>
        body {
          font-family: Arial, sans-serif;
          color: #333;
        }
        .header {
          background-color: rgb(236, 43, 29);
          color: #fff;
          padding: 15px;
          text-align: center;
        }
        .content {
          padding: 20px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 20px;
          font-size: 14px;
        }
        table, th, td {
          border: 1px solid #ccc;
        }
        th {
          background-color: #eb2d53;
          font-weight: bold;
          color:  #ffffff
        }
        th, td {
          padding: 10px;
          text-align: left;
        }
        .btn {
          padding: 10px 20px;
          border-radius: 4px;
          color: #fff;
          text-decoration: none;
          font-size: 14px;
          margin: 10px 10px 0 0;
          display: inline-block;
        }
        .approve {
          background-color: #28a745;
        }
        .reject {
          background-color: #dc3545;
        }
        .footer {
          margin-top: 30px;
          font-size: 13px;
          color: #555;
        }
      </style>
    </head>
    <body>
    
      <div class="content">
        <p>Dear Approver,</p>
        <p>The available balance for the entity listed below is currently insufficient.</p>
        <p>Your approval is required for the release of the petty cash for the <strong>requested amount</strong> mentioned below.
        <table>
          <thead>
            <tr>
              <th>Company</th>
              <th>Department</th>
              <th>Requested Amount (₹)</th>
              <th>Total Available Balance(₹)</th>
              <th>Last Replenishment Amount(₹)</th>
              <th>Last Replenishment Date</th>
              ${ResendRemark ? `<th>Remark</th>` : ""}
              </tr>
          </thead>
          <tbody>
                <tr>
                  <td>${rows?.company_name}</td>
                  <td>${rows?.department || ""}</td>
                  <td><strong>${rows?.reqAmount}</strong></td>   
                  <td>${rows?.total_available_balance}</td> 
                  <td>${rows?.lastRefillAmount || ""}</td>   
                  <td>${rows?.lastRefillDate || ""}</td>   
                 ${ResendRemark ? `<td>${ResendRemark}</td>` : ""}       
                </tr>
          </tbody>
        </table>
       <p style="margin-top: 20px;">Kindly click on the appropriate button below to approve or reject.</p>
      <div style="margin-top: 20px">
        <a
          href="${backendUrl}/api/approval1/${rows?.company_id}"
          style="
            margin-left: 10px;
            padding: 5px 10px;
            background-color: #28a745;
            color: white;
            text-decoration: none;
            border: none;
            cursor: pointer;
          "
        >
          Approve
        </a>

        <a
          href="${frontendUrl}/emailReject?company_id=${rows?.company_id}"
          style="
            margin-left: 10px;
            padding: 5px 10px;
            background-color: #dc3545;
            color: white;
            text-decoration: none;
            border: none;
            cursor: pointer;
          "
        >
          Raise a query
        </a>
      </div>

        <div class="footer">
          <p><strong>Note:</strong> This is an auto-generated summary of petty cash amount. Please take appropriate action.</p>
          <p>Regards,<br/>Ambit-Admin</p>
        </div>
      </div>
    </body>
  </html>`;
};

const PettyCashEmailApproval1 = (data) => {
  const rows = data || [];

  return `<html>
    <head>
      <style>
        body {
          font-family: Arial, sans-serif;
          color: #333;
        }
        .header {
          background-color: rgb(236, 43, 29);
          color: #fff;
          padding: 15px;
          text-align: center;
        }
        .content {
          padding: 20px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 20px;
          font-size: 14px;
        }
        table, th, td {
          border: 1px solid #ccc;
        }
        th {
         background-color: #eb2d53;
          font-weight: bold;
          color:  #ffffff
        }
        th, td {
          padding: 10px;
          text-align: left;
        }
        .btn {
          padding: 10px 20px;
          border-radius: 4px;
          color: #fff;
          text-decoration: none;
          font-size: 14px;
          margin: 10px 10px 0 0;
          display: inline-block;
        }
        .approve {
          background-color: #28a745;
        }
        .reject {
          background-color: #dc3545;
        }
        .footer {
          margin-top: 30px;
          font-size: 13px;
          color: #555;
        }
      </style>
    </head>
    <body>
    
      <div class="content">
        <p>Dear Approver,</p>
        <p>The 1st Level Approval has been approved by <strong>${
          data.level1
        }</strong> on <strong>${data.level1Date}</strong>.</p>
        <p>This is now forwarded for your review and 2nd-level approval.
        <table>
          <thead>
            <tr>
              <th>Company</th>
                <th>Department</th>
                <th>Requested Amount (₹)</th>
                <th>Total Available Balance(₹)</th>
                <th>Last Replenishment Amount(₹)</th>
                <th>Last Replenishment Date</th>
              ${data.remark ? `<th>Remark</th>` : null}
            </tr>
          </thead>
          <tbody>
          <tr>
                  <td>${rows?.Company}</td>
                  <td>${rows?.Department || ""}</td>
                  <td><strong>${rows?.Requested_Amount}</strong></td>  
                   <td>${rows?.total_available_balance}</td> 
                  <td>${rows?.lastRefillAmount || ""}</td>   
                  <td>${rows?.lastRefillDate || ""}</td>
                  ${rows.remark ? `<td>${rows?.remark || ""}</td>`: null}
                  </tr>
          </tbody>
        </table>
       <p style="margin-top: 20px;">Kindly click on the appropriate button below to approve or reject.</p>

        <div style="margin-top: 20px;">
          <a href="${backendUrl}/api/approval2/${
    rows?.CompanyId
  }" class="btn approve">Approve</a>
          <a href="${frontendUrl}/emailReject?company_id=${
    rows?.CompanyId
  }" class="btn reject">Reject with Remarks</a>
          </div>


        <div class="footer">
          <p><strong>Note:</strong> This is an auto-generated summary of petty cash amount. Please take appropriate action.</p>
          <p>Regards,<br/>Ambit-Admin</p>
        </div>
      </div>
    </body>
  </html>`;
};

const EmailBalanceSummaryafterApproval = (data, IsOpen) => {
  const rows = data || [];

  return `<html>
    <head>
      <style>
        body {
          font-family: Arial, sans-serif;
          color: #333;
        }
        .header {
          background-color: rgb(236, 43, 29);
          color: #fff;
          padding: 15px;
          text-align: center;
        }
        .content {
          padding: 20px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 20px;
          font-size: 14px;
        }
        table, th, td {
          border: 1px solid #ccc;
        }
        th {
          background-color: #eb2d53;
          font-weight: bold;
          color:  #ffffff
        }
        th, td {
          padding: 10px;
          text-align: left;
        }
        .btn {
          padding: 10px 20px;
          border-radius: 4px;
          color: #fff;
          text-decoration: none;
          font-size: 14px;
          margin: 10px 10px 0 0;
          display: inline-block;
        }
        .approve {
          background-color: #28a745;
        }
        .reject {
          background-color: #dc3545;
        }
        .footer {
          margin-top: 30px;
          font-size: 13px;
          color: #555;
        }
      </style>
    </head>
    <body>
    
      <div class="content">
        <p>Dear Sir/Ma'am,</p>
        <p>Kindly initiate the Replenishment process as per the details below:</p>

        <table>
          <thead>
            <tr>
              <th>Company</th>
                <th>Department</th>
                <th>Requested Amount (₹)</th>
                <th>Total Available Balance(₹)</th>
                <th>Approved By(Level 1)</th>
                <th>Approved By(Level 2)</th>
                <th>Last Replenishment Amount(₹)</th>
                <th>Last Replenishment Date</th>
            </tr>
          </thead>
          <tbody>
          <tr>
                  <td>${rows?.company_name}</td>
                  <td>${rows?.department || ""}</td>
                  <td>${rows?.reqAmount}</td>  
                  <td>${rows?.total_available_balance}</td> 
                  <td>${rows?.level1}<br/> ${
    IsOpen["1st_approval_date"] || ""
  }</td> 
                  <td>${rows?.level2} <br/>${
    IsOpen["2nd_approval_date"] || ""
  }</td> 
                  <td>${rows?.lastRefillAmount || ""}</td>   
                  <td>${rows?.lastRefillDate || ""}</td>                     
                  </tr>
          </tbody>
        </table>
        <div class="footer">
          <p><strong>Note:</strong> This is an auto-generated summary of petty cash amount. Please take appropriate action.</p>
          <p>Regards,<br/>Ambit-Admin</p>
        </div>
      </div>
    </body>
  </html>`;
};
const rejectEmailApproval = (findDataById) => {
  return `<html>
    <head>
      <style>
        body {
          font-family: Arial, sans-serif;
          color: #333;
        }
        .header {
          background-color: rgb(236, 43, 29);
          color: #fff;
          padding: 15px;
          text-align: center;
        }
        .content {
          padding: 20px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 20px;
          font-size: 14px;
        }
        table, th, td {
          border: 1px solid #ccc;
        }
        th {
          background-color: #eb2d53;
          font-weight: bold;
          color:  #ffffff
        }
        th, td {
          padding: 10px;
          text-align: left;
        }
        .btn {
          padding: 10px 20px;
          border-radius: 4px;
          color: #fff;
          text-decoration: none;
          font-size: 14px;
          margin: 10px 10px 0 0;
          display: inline-block;
        }
        .approve {
          background-color: #28a745;
        }
        .reject {
          background-color: #dc3545;
        }
        .footer {
          margin-top: 30px;
          font-size: 13px;
          color: #555;
        }
      </style>
    </head>
    <body>
    
      <div class="content">
        <p>Dear Admin,</p>
        <p>An approver has raised a query on a petty cash request approval  for <strong> ${
          findDataById.Company
        }.</strong></p>

        <table>
          <thead>
            <tr>
              <th>Company</th>
                <th>Department</th>
                <th>Requested Amount (₹)</th>
                <th>1st Approval Status</th>
                <th>2nd Approval Status</th>
                <th>Approver Remark</th>
            </tr>
          </thead>
          <tbody>
          <tr>
                  <td>${findDataById?.Company}</td>
                  <td>${findDataById?.Department || ""}</td>
                  <td>${findDataById?.Requested_Amount}</td>  
                  <td>
                      ${
                        findDataById["1st_approval_status"] &&
                        findDataById["1st_approval_date"]
                          ? findDataById["1st_approval_status"] +
                            " On " +
                            findDataById["1st_approval_date"]
                          : "-"
                      }
                   </td> 

                  <td>
                    ${
                      findDataById["2nd_approval_status"] &&
                      findDataById["2nd_approval_date"]
                        ? findDataById["2nd_approval_status"] +
                          " On " +
                          findDataById["2nd_approval_date"]
                        : "-"
                    }
                  </td> 
                  <td>${
                    findDataById["Approver Remark"] || ""
                  }</td>                     
                  </tr>
          </tbody>
        </table>
        <p style="margin-top: 20px">For resend the request, please log in to the system and add your clarification under the Email Tracking page, then resend the request for approval.</p>
        <div class="footer">
          <p><strong>Note:</strong> This is an auto-generated summary of petty cash amount. Please take appropriate action.</p>
          <p>Regards,<br/>Ambit-Admin</p>
        </div>
      </div>
    </body>
  </html>`;
};
const PettyCashRejectEmailApproval = (data) => {
  const rows = data || [];

  return `<html>
    <head>
      <style>
        body {
          font-family: Arial, sans-serif;
          color: #333;
        }
        .header {
          background-color: rgb(236, 43, 29);
          color: #fff;
          padding: 15px;
          text-align: center;
        }
        .content {
          padding: 20px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 20px;
          font-size: 14px;
        }
        table, th, td {
          border: 1px solid #ccc;
        }
        th {
          background-color: #f2f2f2;
          font-weight: bold;
        }
        th, td {
          padding: 10px;
          text-align: left;
        }
        .btn {
          padding: 10px 20px;
          border-radius: 4px;
          color: #fff;
          text-decoration: none;
          font-size: 14px;
          margin: 10px 10px 0 0;
          display: inline-block;
        }
        .approve {
          background-color: #28a745;
        }
        .reject {
          background-color: #dc3545;
        }
        .footer {
          margin-top: 30px;
          font-size: 13px;
          color: #555;
        }
      </style>
    </head>
    <body>
    
      <div class="content">
        <p>Dear Sir/Ma'am,</p>
        <p>The petty cash balance for the entity listed below is currently below the specified limit</p>

        <table>
          <thead>
            <tr>
              <th>Company</th>
                <th>Department</th>
                <th>Requested Amount (₹)</th>
            </tr>
          </thead>
          <tbody>
                  <tr>
                  <td>${rows?.Company}</td>
                  <td>${rows?.Department}</td>
                  <td>${rows?.Request_Amount}</td>                  
                  </tr>
          </tbody>
        </table>

      <div style="margin-top: 20px">
        <a
          href="${backendUrl}/api/approval1/${rows?.CompanyId}"
          style="
            margin-left: 10px;
            padding: 5px 10px;
            background-color: #28a745;
            color: white;
            text-decoration: none;
            border: none;
            cursor: pointer;
          "
        >
          Approve
        </a>

        <a
          href="${frontendUrl}/emailReject/${rows?.CompanyId}"
          style="
            margin-left: 10px;
            padding: 5px 10px;
            background-color: #dc3545;
            color: white;
            text-decoration: none;
            border: none;
            cursor: pointer;
          "
        >
          Reject with remark
        </a>
      </div>

        <div class="footer">
          <p><strong>Note:</strong> This is an auto-generated summary of petty cash amount. Please take appropriate action.</p>
          <p>Regards,<br/>Finance Team</p>
        </div>
      </div>
    </body>
  </html>`;
};

const VoucherMailUserApproval = (data) => {
  const rows = Array.isArray(data) ? data : [data];
  const firstRow = rows[0] || {};
  const currentBaseUrl = frontendUrl;
  const apiBaseUrl = backendUrl;

  // Build plain refs
  const refString = rows
    .map(
      (row) =>
        `${row["Voucher ID"] || row["Voucher Id"]}:${row["Voucher Type Id"]}`
    )
    .join(",");

  // Encrypt refs object
  const encryptedReject = encodeURIComponent(encrypt({ rows }));
  const encryptedApprove = encodeURIComponent(encrypt({ refs: refString }));
  return `
    <html>
      <body>
        <div style="font-family: Arial, sans-serif;">
          <p>Dear ${firstRow["User Name"]},</p>
          <p>Your petty cash vouchers have been submitted for approval with the following details:</p>

          <table border="1" style="border-collapse: collapse; width: 100%; text-align: center; margin-top: 20px;">
            <thead>
              <tr style="background-color:rgb(219, 52, 52); color: rgb(250, 246, 246);">
                <th>Sr.No</th>
                <th>Voucher ID</th>
                <th>Voucher Type</th>
                <th>Created BY</th>
                <th>Expense Date</th>
                <th>User Name</th>
                <th>Company</th>
                <th>Department</th>
                <th>Area Name / Travel Mode / Particular</th>
                <th>Travel Details / Quantity / Service</th>
                <th>Remarks</th>
                <th>Rate</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              ${rows
                .map(
                  (row, i) => `
                  <tr>
                    <td>${i + 1}</td>
                    <td>${row["Voucher ID"] || row["Voucher Id"] || ""}</td>
                    <td>${row["Voucher Type"] || row["voucher type"] || ""}</td>
                    <td>${row["Created By"] || ""}</td>
                    <td>${row["Expense_Date"] || ""}</td>
                    <td>${row["User Name"] || ""}</td>
                    <td>${row["Company Details"] || ""}</td>
                    <td>${row["User Department"] || ""}</td>
                    <td>${
                      row["Area"] ||
                      row["Travel Mode"] ||
                      row["Particular"] ||
                      "-"
                    }</td>
                    <td>${
                      row["Service"] ||
                      row["Travel Details"] ||
                      row["Quantity"] ||
                      "-"
                    }</td>
                    <td>${row["Remark"] || row["Remarks"] || "-"}</td>
                    <td>${row["Rate"] || "-"}</td>
                    <td>${row["Amount"] || row["Expense"] || "0"}</td>
                  </tr>`
                )
                .join("")}
            </tbody>
          </table>

          <div style="margin-top: 20px; font-weight: bold;">
            Total Amount: ₹
            ${rows
              .reduce(
                (total, row) =>
                  total +
                  (parseFloat(row["Amount"]) ||
                    parseFloat(row["Expense"]) ||
                    0),
                0
              )
              .toFixed(2)}
          </div>

          <div style="margin-top: 20px; text-align: center;">
            <a href="${apiBaseUrl}/api/approve?q=${encryptedApprove}" 
               style="padding: 10px 20px; background-color: #28a745; color: white; text-decoration: none; margin-right: 20px; display: inline-block;">
              Approve Vouchers
            </a>

            <a href="${currentBaseUrl}/reject-remarks?q=${encryptedReject}" 
               style="padding: 10px 20px; background-color: #dc3545; color: white; text-decoration: none;  display: inline-block;">
              Reject with Remarks
            </a>
          </div>

          <p style="margin-top: 20px;">If you have any questions, feel free to contact us.</p>
          <p>Best regards,<br/>${
            firstRow["Created By"] || "Petty Cash Team"
          }</p>
        </div>
      </body>
    </html>
  `;
};

const VoucherMailAdminApproval = (data) => {
  const rows = Array.isArray(data) ? data : [data];
  const firstRow = rows[0] || {};
  const currentBaseUrl = frontendUrl;
  const apiBaseUrl = backendUrl;

  // Build plain refs
  const refString = rows
    .map(
      (row) =>
        `${row["Voucher ID"] || row["Voucher Id"]}:${row["Voucher Type Id"]}`
    )
    .join(",");

  // Encrypt refs object
  const encrypted = encodeURIComponent(encrypt({ refs: refString }));
  const encryptedReject = encodeURIComponent(encrypt({ rows }));

  return `
    <html>
      <body>
        <div style="font-family: Arial, sans-serif;">
          <p>Dear Approver,</p>
          <p>Your petty cash vouchers have been submitted for approval with the following details:</p>

          <table border="1" style="border-collapse: collapse; width: 100%; text-align: center; margin-top: 20px;">
            <thead>
              <tr style="background-color:rgb(219, 52, 52); color: rgb(250, 246, 246);">
                <th>Sr.No</th>
                <th>Voucher ID</th>
                <th>Voucher Type</th>
                <th>Created BY</th>
                <th>Expense Date</th>
                <th>User Name</th>
                <th>Company</th>
                <th>Department</th>
                <th>Area Name / Travel Mode / Particular</th>
                <th>Travel Details / Quantity / Service</th>
                <th>Remarks</th>
                <th>Rate</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              ${rows
                .map(
                  (row, i) => `
                  <tr>
                    <td>${i + 1}</td>
                    <td>${row["Voucher ID"] || row["Voucher Id"] || ""}</td>
                    <td>${row["Voucher Type"] || row["voucher type"] || ""}</td>
                    <td>${row["Created By"] || ""}</td>
                    <td>${row["Expense_Date"] || ""}</td>
                    <td>${row["User Name"] || ""}</td>
                    <td>${row["Company Details"] || ""}</td>
                    <td>${row["User Department"] || ""}</td>
                    <td>${
                      row["Area"] ||
                      row["Travel Mode"] ||
                      row["Particular"] ||
                      "-"
                    }</td>
                    <td>${
                      row["Service"] ||
                      row["Travel Details"] ||
                      row["Quantity"] ||
                      "-"
                    }</td>
                    <td>${row["Remark"] || row["Remarks"] || "-"}</td>
                    <td>${row["Rate"] || "-"}</td>
                    <td>${row["Amount"] || row["Expense"] || "0"}</td>
                  </tr>`
                )
                .join("")}
            </tbody>
          </table>

          <div style="margin-top: 20px; font-weight: bold;">
            Total Amount: ₹
            ${rows
              .reduce(
                (total, row) =>
                  total +
                  (parseFloat(row["Amount"]) ||
                    parseFloat(row["Expense"]) ||
                    0),
                0
              )
              .toFixed(2)}
          </div>

          <div style="margin-top: 20px; text-align: center;">
            <a href="${apiBaseUrl}/api/approve-admin?q=${encrypted}" 
               style="padding: 10px 20px; background-color: #28a745; color: white; text-decoration: none; margin-right: 20px; display: inline-block;">
              Approve Vouchers
            </a>

            <a href="${currentBaseUrl}/raiseQueryAdmin?q=${encryptedReject}" 
               style="padding: 10px 20px; background-color: #28a745; color: white; text-decoration: none; margin-right: 20px; display: inline-block;">
              Raise Query with Remarks
            </a>
            <a href="${currentBaseUrl}/rejectAdmin?q=${encryptedReject}" 
               style="padding: 10px 20px; background-color: #dc3545; color: white; text-decoration: none; margin-right: 20px; display: inline-block;">
              Reject with Remarks
            </a>
          </div>

          <p style="margin-top: 20px;">If you have any questions, feel free to contact us.</p>
          <p>Best regards,<br/>${"Ambit-Admin"}</p>
        </div>
      </body>
    </html>
  `;
};

const VoucherMailReject = (data) => {
  const rows = Array.isArray(data) ? data : [data];
  const firstRow = rows[0] || {};

  return `
    <html>
      <body>
        <div style="font-family: Arial, sans-serif;">
          <p>Dear ${firstRow["Created_by_Email"]},</p>
          <p>The petty cash vouchers you submitted have been rejected.</p>

          <table border="1" style="border-collapse: collapse; width: 100%; text-align: center; margin-top: 20px;">
            <thead>
              <tr style="background-color:rgb(219, 52, 52); color: rgb(250, 246, 246);">
                <th>Sr.No</th>
                <th>Voucher ID</th>
                <th>Voucher Type</th>
                <th>Created BY</th>
                <th>Expense Date</th>
                <th>User Name</th>
                <th>Company</th>
                <th>Department</th>
                <th>Area Name / Travel Mode / Particular</th>
                <th>Travel Details / Quantity / Service</th>
                <th>Remarks</th>
                <th>Rate</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              ${rows
                .map(
                  (row, i) => `
                  <tr>
                    <td>${i + 1}</td>
                    <td>${row["Voucher ID"] || row["Voucher Id"] || ""}</td>
                    <td>${row["Voucher Type"] || row["voucher type"] || ""}</td>
                    <td>${row["Created By"] || ""}</td>
                    <td>${row["Expense_Date"] || ""}</td>
                    <td>${row["User Name"] || ""}</td>
                    <td>${row["Company Details"] || ""}</td>
                    <td>${row["User Department"] || ""}</td>
                    <td>${
                      row["Area"] ||
                      row["Travel Mode"] ||
                      row["Particular"] ||
                      "-"
                    }</td>
                    <td>${
                      row["Service"] ||
                      row["Travel Details"] ||
                      row["Quantity"] ||
                      "-"
                    }</td>
                    <td>${row["Remark"] || row["Remarks"] || "-"}</td>
                    <td>${row["Rate"] || "-"}</td>
                    <td>${row["Amount"] || row["Expense"] || "0"}</td>
                  </tr>`
                )
                .join("")}
            </tbody>
          </table>

          <div style="margin-top: 20px; font-weight: bold;">
            Total Amount: ₹
            ${rows
              .reduce(
                (total, row) =>
                  total +
                  (parseFloat(row["Amount"]) ||
                    parseFloat(row["Expense"]) ||
                    0),
                0
              )
              .toFixed(2)}
          </div>
          <p style="margin-top: 20px;">If you have any questions, feel free to contact us.</p>
        </div>
      </body>
    </html>
  `;
};

module.exports = {
  PettyCashAdminApproval,
  PettyCashEmailApproval,
  PettyCashEmailApproval1,
  PettyCashRejectEmailApproval,
  VoucherMailUserApproval,
  VoucherMailAdminApproval,
  VoucherMailReject,
  EmailBalanceSummaryafterApproval,
  rejectEmailApproval,
};
