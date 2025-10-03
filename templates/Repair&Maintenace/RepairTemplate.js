require("dotenv").config();
const { encrypt } = require("../../utils/encryption");

const RepairTemplate = (data, userDetails, id) => {
  console.log(data, "data");
  const apiBase = process.env.BACKEND_URL;
  const API = `${apiBase}/api/adminHelpDesk`;
  const encrypt1 = encrypt({ id: id, type: "Approve" });
  const encrypt2 = encrypt({ id: id, type: "Reject" });
  return `<html>
                <head>
                      <style>
                table {
                  width: 100%;
                  border-collapse: collapse;
                }
                table, th, td {
                  border: 1px solid black;
                }
                th {
                  background-color: red;
                  color: white;
                  padding: 8px;
                  text-align: left;
                }
                td {
                  padding: 8px;
                  text-align: left;
                }
              </style>
                </head>
                <body>
                <p>Dear Approver,</p>
                <p>Please find below the Repair & Maintenance request details for your approval:</p>
                  <table>
                    <thead>
                      <tr>
                        <th>Subject</th>
                        <th>Vendor</th>
                        <th>Purchase Order</th>
                        <th>Total Cost</th>
                        <th>Description(Action Taken)</th>
                      </tr>
                    </thead>
                    <tbody>
                    <tr>
                    <td>${data.Subject}</td>
                    <td>${data.vendor}</td>
                    <td>${data.purchase_order || ""}</td>
                    <td>${data.cost || ""}</td>
                    <td>${data.description || ""}</td>
                  </tr>
                  </tbody>
                </table>
                <p>Kindly click on the appropriate button below to approve or reject.</p>
                <div style="margin-top:20px;">
            <a href="${API}/ApprovalDetails?encryptedData=${encrypt1}" style="margin-left:10px;padding:5px 10px;background:#28a745;color:white;text-decoration:none;border:none;cursor:pointer;" target="_blank">Approve</a>
            <a href="${API}/ApprovalDetails?encryptedData=${encrypt2}" style="margin-left:10px;padding:5px 10px;background:#dc3545;color:white;text-decoration:none;border:none;cursor:pointer;" target="_blank">Reject</a>
         
          </div><br/>
                <p>Thank you!</p>
 
                <p>${userDetails?.name}</p>
              </body>
               </html>`;
};

module.exports = {
  RepairTemplate,
};
