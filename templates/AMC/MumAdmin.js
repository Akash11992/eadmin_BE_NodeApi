const generateTemplateMum = (data) => {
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
              <p>Dear Sir/Ma'am</p>
              <p>This is a reminder that below contracts are set to expire in the upcoming months.</p>
              <table>
                <thead>
                  <tr>
                   <th>Entity</th>
                    <th>Vendor</th>
                    <th>Equipment Details</th>
                    <th>AMC Type</th>
                    <th>Start Date</th>
                    <th>End Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
            ${data
              ?.map((item) => {
                return `<tr>
                <td>${item.Entity}</td>
                <td>${item.Vendor}</td>
                <td>${item.equipmentDetails}</td>
                <td>${item.amcType}</td>
                <td>${item.fromDate}</td>
                <td>${item.endDate}</td>
                 <td>${item.status}</td>
              </tr>`;
              })
              .join("")}
              </tbody>
            </table>
            <p>Kindly take the necessary steps for renewal </p>
            <p>Thank you!</p>
          </body>
           </html>`;
};

module.exports = {
  generateTemplateMum,
};
