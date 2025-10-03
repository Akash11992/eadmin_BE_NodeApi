const generateTemplate = (data) => {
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
              th, td {
                padding: 8px;
                text-align: left;
              }
            </style>
          </head>
          <body>
            <h2>AWB Records Pending Update</h2>
            <p>Dear User,</p>
            <p>The following AWB records need to be updated:</p>
            <table>
              <thead>
                <tr>
                  <th>Reference No</th>
                  <th>Sender Name</th>
                  <th>Sender Department</th>
                  <th>Consignee Name</th>
                  <th>Pincode</th>
                  <th>Official/Personal</th>
                </tr>
              </thead>
              <tbody>
          ${data
            ?.map((item) => {
              return `<tr>
              <td>${item.reference_no}</td>
              <td>${item.sender_name}</td>
              <td>${item.sender_department}</td>
              <td>${item.consignee_name}</td>
              <td>${item.pincode}</td>
              <td>${item.official_or_personal}</td>
            </tr>`;
            })
            .join("")}
            </tbody>
          </table>
          <p>Please take necessary action to update the missing AWB records.</p>
          <p>Thank you!</p>
        </body>
         </html>`;
};

module.exports = {
  generateTemplate,
};
