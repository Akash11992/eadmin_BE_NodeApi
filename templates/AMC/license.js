const generateTemplateLicense = (data) => {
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
                  <p>This is a reminder that below License are set to expire in upcoming months.</p>
                  <table>
                    <thead>
                      <tr>
                       <th>Name Of Govt. Agency</th>
                        <th>License Type</th>
                        <th>License Number</th>
                        <th>Region Ward</th>
                        <th>License Period</th>
                        <th>Name Of Service Vendor</th>
                        <th>Renewal Due Date<th>
                      </tr>
                    </thead>
                    <tbody>
                ${data
                  ?.map((item) => {
                    return `<tr>
                    <td>${item.NameOfGovtAgency}</td>
                    <td>${item.LicenseType}</td>
                    <td>${item.LicenseNumber}</td>
                    <td>${item.RegionWard}</td>
                    <td>${item.LicensePeriod}</td>
                    <td>${item.NameOfServiceVendor}</td>
                    <td>${item.RenewalDueDate}</td>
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
  generateTemplateLicense,
};
