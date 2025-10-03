const express = require("express");
const {
  GetRoles,
  CreateRoles,
  UpdateRoles,
  CreateUser,
  UpdateUser,
  GetUserByCompany,
  GetRoleById,
  GetUserByUserId,
  DeleteRoles,
  DeleteUser,
  GetRMNameBycompanyId,
  getPagesAndModulesByRole,
} = require("../../controllers/SettingModules/UserController");
const {
  createRoleValidator,
  updateRoleValidator,
  deleteRoleValidator,
  createUserValidator,
  deleteUserValidator,
  updateUserValidator,
  getUserValidator,
} = require("../../validators/user");
const autoWrapRoutes = require("../../../utils/autoWrapRoutes");
const router = autoWrapRoutes(express.Router());
const validateRequest = require("../../middlewares/validatorMiddleware");
const decryptRequest = require("../../middlewares/decryptRequest");
const encryptResponse = require("../../middlewares/encryptResponse");
const VerifyToken = require("../../middlewares/authMiddleware");

router.get("/get-roles",decryptRequest,encryptResponse, VerifyToken, GetRoles);

router.post(
  "/create-role",decryptRequest,
  validateRequest(createRoleValidator),
  VerifyToken,encryptResponse,
  CreateRoles
);

router.post(
  "/update-role",decryptRequest,
  validateRequest(updateRoleValidator),
  VerifyToken,encryptResponse,
  UpdateRoles
);

router.post(
  "/delete-role",decryptRequest,
  validateRequest(deleteRoleValidator),
  VerifyToken,encryptResponse,
  DeleteRoles
);

router.post(
  "/create-user",decryptRequest,
  validateRequest(createUserValidator),
  VerifyToken,encryptResponse,
  CreateUser
);

router.post(
  "/update-user",decryptRequest,
  validateRequest(updateUserValidator),
  VerifyToken,encryptResponse,
  UpdateUser
);
router.post(
  "/delete-user",decryptRequest,
  validateRequest(deleteUserValidator),
  VerifyToken,encryptResponse,
  DeleteUser
);
router.get("/getUserList", VerifyToken,decryptRequest,encryptResponse, GetUserByCompany);
router.post(
  "/get-user",decryptRequest,
  validateRequest(getUserValidator),
  VerifyToken,encryptResponse,
  GetUserByUserId
);
router.post("/getRoleById", VerifyToken,decryptRequest,encryptResponse, GetRoleById);
router.get("/getRMname", VerifyToken,decryptRequest,encryptResponse, GetRMNameBycompanyId);
router.post("/pagesAndModules", VerifyToken,decryptRequest,encryptResponse, getPagesAndModulesByRole);

module.exports = router;
