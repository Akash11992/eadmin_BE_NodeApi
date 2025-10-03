const express = require('express');
const VerifyToken = require("../../middlewares/authMiddleware");
const autoWrapRoutes = require("../../../utils/autoWrapRoutes");
const decryptRequest = require("../../middlewares/decryptRequest");
const encryptResponse = require("../../middlewares/encryptResponse");
const router = autoWrapRoutes(express.Router());
const customerSatisfactionFormController = require('../../controllers/CustomerSatisfactionForm/customerSatisfactionForm');

// POST route to insert a new form
router.post('/insertCustomerSatisfaction',decryptRequest,encryptResponse,VerifyToken, customerSatisfactionFormController.insertForm);

// PUT route to update an existing form
router.put('/updateCustomerSatisfaction',decryptRequest,encryptResponse,VerifyToken, customerSatisfactionFormController.updateForm);

// DELETE route to soft delete an existing form
router.post('/deleteCustomerSatisfaction',decryptRequest,encryptResponse, VerifyToken,customerSatisfactionFormController.softDeleteForm); // Using DELETE for soft delete

// GET route to retrieve form(s)
router.post('/getCustomerSatisfaction',VerifyToken,encryptResponse, customerSatisfactionFormController.getForm);
router.get('/getCustomerSatisfaction/:formID',encryptResponse, customerSatisfactionFormController.getFormByFormId);

router.post('/addCustomerSatisfactionFormData',decryptRequest,encryptResponse, customerSatisfactionFormController.insertFormData);
router.get('/getCustomerSatisfactionFormData/:formID',customerSatisfactionFormController.getFormData);


//Category details 
router.post('/category_details_add_update',VerifyToken,decryptRequest,encryptResponse, customerSatisfactionFormController.insert_update_category_details);
router.put('/delete_category_by_id',VerifyToken,decryptRequest,encryptResponse, customerSatisfactionFormController.delete_category_details);
router.post('/get_details_by_id',VerifyToken,decryptRequest,encryptResponse, customerSatisfactionFormController.get_category_details);

module.exports = router;