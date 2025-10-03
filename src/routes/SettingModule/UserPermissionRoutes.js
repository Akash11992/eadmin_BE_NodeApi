const express = require("express");
const decryptRequest = require("../../middlewares/decryptRequest");
const encryptResponse = require("../../middlewares/encryptResponse");
const autoWrapRoutes = require("../../../utils/autoWrapRoutes");
const router = autoWrapRoutes(express.Router());
const {
  create,
  update,
  findById,
  permissionById,
  findCount,
  getForms,
  getModules,
  permissionByRoleIdForDisplay,
} = require("../../controllers/SettingModules/UserPermissionController");
const VerifyToken = require("../../middlewares/authMiddleware");

// Create a new user permission
router.post("/create", VerifyToken,decryptRequest,encryptResponse, create);

// Update existing user permission
router.put("/update", VerifyToken,decryptRequest,encryptResponse, update);

// Find user permissions by ID
router.post("/findById", VerifyToken,decryptRequest,encryptResponse, findById);

// Get permissions by role ID
router.post("/permissionById", VerifyToken,decryptRequest,encryptResponse, permissionById);
router.post(
  "/permissionByIdForDisplay",
  VerifyToken,decryptRequest,encryptResponse,
  permissionByRoleIdForDisplay
);

// Get count of permissions for a role
router.post("/getCount", VerifyToken,decryptRequest,encryptResponse, findCount);

// Get forms associated with module IDs
router.post("/getforms", VerifyToken,decryptRequest,encryptResponse, getForms);

// Get all modules
router.get("/getmodules", VerifyToken,decryptRequest,encryptResponse, getModules);

module.exports = router;
