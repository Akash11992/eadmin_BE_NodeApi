const database = require("../BaseModel")
const CustomerSatisfactionForm = {
  insertForm: async (req, formDetails) => {
    const userDetails = req.user; 
    const formJsonString = JSON.stringify(formDetails.formJson);
      return database.query(
        `CALL sp_insert_CustomerSatisfactionForm(?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          formDetails.formName,
          formJsonString,
          userDetails.companyId, // Use companyId from JWT
          formDetails.categoryId,
          formDetails.status,
          formDetails.publishURL,
          formDetails.qrCode,
          formDetails.isActive,
          userDetails.user_id, // Use user_id from JWT
        ]
      );
  },

// ========================================================================
  // Update an existing form using stored procedure and JWT verification
  updateForm: async (req, formDetails) => {
    const userDetails = req.user;// Extract user details from JWT
    const formJsonString = JSON.stringify(formDetails.formJson);
    return database.query(
        `CALL sp_update_CustomerSatisfactionForm(?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          formDetails.formID, // Pass the form ID to update
          formDetails.formName,
          formJsonString,
          userDetails.companyId, // Use companyId from JWT
          formDetails.categoryId,
          formDetails.status,
          formDetails.publishURL,
          formDetails.qrCode,
          userDetails.user_id, // Use user_id from JWT for updated_by
        ]
      );
  },
// =======================================================================
  // Soft delete a form using stored procedure
  softDeleteForm: async (req, formID) => {
    const userDetails = req.user;  // Extract user details from JWT
     return database.query(
        `CALL sp_softDelete_CustomerSatisfactionForm(?, ?)`,
        [formID, userDetails.user_id] // Pass form ID and user_id
      );
  },
// ===========================================================================
  // Retrieve forms based on FormID or CompanyID
  getForm: async (formID, companyID) => {
    console.log(formID,companyID)
    const formIdValue = formID !== undefined ? formID : null; 
      console.log(formIdValue,"formIdValue")
    return database.query(
        `CALL sp_get_CustomerSatisfactionForm(?,?)`,
        [formIdValue,companyID]
      ); 
  },

// =======================================================
  insertFormData: async (formDetails) => {
    const dataJsonString = JSON.stringify(formDetails.Datajson); // Convert form data to JSON string
      return database.query(
        `CALL sp_insert_CustomerSatisfactionformData(?, ?,?)`,
        [
          formDetails.formID, // FormID comes from request body
          formDetails.emailId || null,
          dataJsonString, // Pass the form data JSON
        ]
      );
  },

  // ==========================================================
  getFormData: async (formID) => {
      return database.query(
        `CALL sp_getCustomerSatisfactionFormdata(?)`,
        [formID]
      );
  },
  // ======================================================================
  insert_update_category: async (req,user_details) => {
    return database.query(
        `CALL EA_ADMIN_INSERT_CATEGORY_DETAILS(?,?,?,?,?,?)`,
        [
          user_details.user_id,
          user_details.companyId,
          req.body.category_name,
          req.body.category_status || 0,
          req.body.category_description,
          req.body.category_id
        ]
      );
  },

  // ============================================================
  delete_category: async (req) => {
    console.log(req.body)
      return database.query(
        `CALL EA_ADMIN_DELETE_CATEGORY(?)`,
        [req.body.category_id]
      );
  },
  // =============================================================
  get_by_id_category_id: async (req,user_details) => {

      return database.query(
        `CALL EA_ADMIN_GET_CATEGORY_ID(?,?)`,
        [
          user_details.user_id,
          req.body.filter_value

        ]
      );
  },
};

module.exports = CustomerSatisfactionForm;