const generateTemplateLease = (data) => {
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
                <p>This is a reminder that below Lease are set to expire in the upcoming months.</p>
                <table>
                  <thead>
                    <tr>
                     <th>Name of Property</th>
                      <th>Address</th>
                      <th>Property Type</th>
                      <th>Entity</th>
                      <th>Tenure Of Agreement Start Date</th>
                      <th>Tenure Of Agreement End Date</th>
                      <th>Lock In Period Start Date</th>
                      <th>Lock In Period End Date</th>
                    </tr>
                  </thead>
                  <tbody>
              ${data
                ?.map((item) => {
                  return `<tr>
                  <td>${item["Name of Property"]}</td>
                  <td>${item.Address}</td>
                  <td>${item["Property Type"]}</td>
                  <td>${item.Entity}</td>
                  <td>${item["Tenure Of Agreement Start Date"]}</td>
                  <td>${item["Tenure Of Agreement End Date"]}</td>
                  <td>${item["Lock In Period Start Date"]}</td>
                  <td>${item["Lock In Period End Date"]}</td>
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
  generateTemplateLease,
};
