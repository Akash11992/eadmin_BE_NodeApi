const generateTemplateContract = (data) => {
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
                <p>This is a reminder that below contracts are set to expire in upcoming months.</p>
                <table>
                  <thead>
                    <tr>
                     <th>Vendor</th>
                      <th>Start Date</th>
                      <th>End Date</th>
                      <th>Type Of Service</th>
                    </tr>
                  </thead>
                  <tbody>
              ${data
                ?.map((item) => {
                  return `<tr>
                  <td>${item.Vendor}</td>
                  <td>${item.StartDate}</td>
                  <td>${item.EndDate}</td>
                  <td>${item.TypeOfService}</td>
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
  generateTemplateContract,
};
