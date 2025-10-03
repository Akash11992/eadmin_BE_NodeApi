const InventoryTemplate = (data) => {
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
                  white-space: nowrap;
                }
                td {
                  padding: 8px;
                  text-align: left;
                }
                    .footer-note {
          font-size: 12px;
          color: #666;
          margin-top: 12px;
        }
        .divider {
          border: 0;
          border-top: 1px solid #ddd;
          margin: 14px 0;
        }
              </style>
              </head>
              <body>
                <p>Dear Sir/Ma'am</p>
                <p>This is a reminder that the following inventory items have not been updated for the past two days.</p>
              <table>
        <thead>
          <tr>
            <th>Stock ID</th>
            <th>Entity</th>
            <th>Business</th>
            <th>Department</th>
            <th>Office Location</th>
            <th>Floor</th>
            <th>Category</th>
            <th>Item Name</th>
            <th>Current Stock</th>
            <th>Last In Used Stock</th>
            <th>Last In Used Stock Date</th>
          </tr>
        </thead>
        <tbody>
          ${data
            ?.map((item) => {
              return `<tr>
                <td>${item["Stock ID"] || ""}</td>
                <td>${item["Entity"] || ""}</td>
                <td>${item["Business"] || ""}</td>
                <td>${item["Department"] || ""}</td>
                <td>${item["Office Location"] || ""}</td>
                <td>${item["Floor"] || ""}</td>
                <td>${item["Category"] || ""}</td>
                <td>${item["Item Name"] || ""}</td>
                <td>${item["Current Stock"] || ""}</td>
                <td>${item["Last In Used Stock"] || ""}</td>
                <td>${item["Last In Used Stock Date"] || ""}</td>
              </tr>`;
            })
            .join("")}
        </tbody>
      </table>
            <p>Kindly take the necessary steps to update the inventory at the earlist </p>
            <p>Thank you!</p>
              <hr class="divider" />
      <p class="footer-note">This is a system-generated email. Please do not reply.</p>
            </body>
             </html>`;
};

module.exports = { InventoryTemplate };
