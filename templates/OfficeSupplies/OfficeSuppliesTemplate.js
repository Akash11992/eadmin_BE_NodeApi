const { encrypt } = require("../../utils/encryption");

require("dotenv").config();

const OfficeSuppliesTemplate = ({ rows, flag }) => {
  const apiBase = process.env.BACKEND_URL;
  const frontentUrl = process.env.FRONTEND_URL;
  const enrichedRows = rows[0]?.TOSR_ITEMS_DETAILS;

  const name =
    flag === "vendor" ? "Vendor" : flag === "approver" ? "Approver" : "Checker";

  const isApprover = flag === "approver";
  const isVendor = flag === "vendor";
  const isDelivered = flag === "deliver";
  const encrypt1 = encrypt({ id: rows[0]?.TOSR_REQUEST_ID, type: "APPROVED" });
  const encrypt2 = encrypt({ id: rows[0]?.TOSR_REQUEST_ID, type: "REJECTED" });
  const encryptID = encrypt({ id: rows[0]?.TOSR_REQUEST_ID });

  const API = `${apiBase}/api`;

  const totalAmount = () => {
    return (enrichedRows || []).reduce(
      (acc, curr) => acc + Number(curr?.TOSR_AMOUNT || 0),
      0
    );
  };

  console.log(totalAmount(), "totalAmount");
  return `
  <!DOCTYPE html>
  <html>
    <body>
  <div style="font-family: Arial, sans-serif;">
    <h3>Dear ${name},</h3>
    <p style="margin-top: 30px;">
     ${
       isApprover
         ? "An office supplies request has been approved by the Checker and forwarded for your approval."
         : isVendor
         ? "Please find below office supplies request for your reference:"
         : isDelivered
         ? `The office supplies requested have been <strong>delivered</strong>.`
         : `A new office supplies request has been raised by ${rows[0]?.TOSR_REQUESTED_BY}. The details are as follows:`
     }
    </p>
    <div style="margin-bottom: 20px;">
      <table border="1" style="border-collapse:collapse;width:100%;text-align:center;">
        <thead>
          <tr style="background-color: #dc3545; color: white;">
            <th>Request Date</th>
    ${isApprover || isVendor ? "<th>Requested By</th>" : ""}
            <th>Entity</th>
            <th>Business</th>
            <th>Department</th>
            <th>Location</th>
            <th>Floor</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>${rows[0]?.requestDate}</td>
    ${isApprover || isVendor ? `<td>${rows[0]?.TOSR_REQUESTED_BY}</td>` : ""}
            <td>${rows[0]?.entity}</td>
            <td>${rows[0]?.business}</td>
            <td>${rows[0]?.department || ""}</td>
            <td>${rows[0]?.location}</td>
            <td>${rows[0]?.floor || ""}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <div>
      <p>Item Details:</p>
      <table border="1" style="border-collapse:collapse;width:100%;text-align:center;">
        <thead>
          <tr style="background-color: #dc3545; color: white;">
            <th>Category</th>
            <th>Item</th>
            <th>Quantity</th>
            <th>Rate</th>
            <th>GST(%)</th>
            <th>Amount(Incl. GST)</th>
               ${isDelivered ? "<th>Recevied Quantity</th>" : ""}
          </tr>
        </thead>
        <tbody>
          ${enrichedRows
            .map(
              (item) => `
            <tr>
              <td>${item.TOSCM_CATEGORY_NAME}</td>
              <td>${item.TOSR_ITEM_NAME}</td>
              <td>${item.TOSR_QUANTITY}</td>
              <td>${item.TOSR_RATE}</td>
              <td>${item.TOSCM_GST}</td>
              <td>${item.TOSR_AMOUNT}</td>
                ${isDelivered ? `<td>${item?.TOSR_RECEIVED_ITEMS}</td>` : ""}
            </tr>
          `
            )
            .join("")}
        </tbody>
      </table>
 <p style="margin-top: 30px;">
     Total Amount:  ₹ ${totalAmount()}
      </p>
    </div>
    <p style="margin-top: 30px;">
   ${
     isApprover
       ? "Kindly click on the appropriate button below to approve or reject these reports. You may also add any remarks; if required."
       : isDelivered
       ? "Kindly verify the delivery details accordingly."
       : "Kindly review and process the request accordingly."
   }

    </p>
     ${
       isApprover
         ? `<div style="margin-top:20px;">
            <a href="${API}/approvalStatus?data=${encrypt1}" style="margin-left:10px;padding:5px 10px;background:#28a745;color:white;text-decoration:none;border:none;cursor:pointer;" target="_blank">Approve</a>
            <a href="${API}/approvalStatus?data=${encrypt2}" style="margin-left:10px;padding:5px 10px;background:#dc3545;color:white;text-decoration:none;border:none;cursor:pointer;" target="_blank">Reject</a>
            <a href="${frontentUrl}/officeSupplyRemark?remark=${encodeURIComponent(
             encryptID
           )}" style="margin-left:10px;text-decoration:none;color:black;font-weight:0.5px;cursor:pointer;" target="_blank">
              <small>
                <span style="text-decoration:underline;color:blue;">Click Here</span> for remark.
              </small>
            </a>
          </div><br/>`
         : ""
     }
    <p>Regards</p>
    <p>Ambit-Admin</p>
    <p style="font-style:italic;font-size:13px;margin-top:20px;">
      This is a system-generated email. Please do not reply.
    </p>
  </div>
    </body>
  </html>
  `;
};

module.exports = { OfficeSuppliesTemplate };
