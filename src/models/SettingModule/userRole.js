const database = require("../BaseModel");

const getRoles = (groupName, companyId) => {
  return database.queryOne("CALL sp_getRole(?,?)", [groupName, companyId]);
};

const createRole = (roleName, description, companyId, groupName, userId) => {
  return database.query("CALL sp_create_role(?,?,?,?,?,?)", [
    roleName,
    description,
    companyId,
    groupName,
    userId,
    null,
  ]);
};

const updateRole = (
  userId,
  roleName,
  description,
  companyId,
  groupName,
  commonRoleId
) => {
  return database.query("CALL sp_update_role(?,?,?,?,?,?)", [
    userId,
    roleName,
    description,
    companyId,
    groupName,
    commonRoleId,
  ]);
};

const getExistingRoles = (commonRoleId) => {
  return database.query("CALL sp_get_existing_roles(?)", [commonRoleId]);
};

const deactivateRoles = async (commonRoleId, inactiveIdsString) => {
  await database.query("CALL sp_deactivate_roles(?, ?)", [
    commonRoleId,
    inactiveIdsString,
  ]);
};

const deleteRole = (roleId, companyId) => {
  return database.queryOne("CALL sp_delete_role(?, ?)", [roleId, companyId]);
};

const checkRoleAssigned = (roleId, companyId) => {
  return database.queryOne("CALL sp_isrole_assigned(?, ?)", [
    roleId,
    companyId,
  ]);
};

const createUser = (payload, hashPass, userDetails) => {
  return database.queryOne(
    "CALL sp_insert_registerUser(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
    [
      payload.Name,
      payload.Email,
      hashPass,
      payload.designationId,
      payload.roleId,
      payload.company_id,
      userDetails.user_id,
      "c",
      userDetails.group_name || null,
      1, // Default active status
      payload.DOJ || null,
      payload.DOB || null,
      payload.LWD || null,
      payload.department || null,
      payload.Sub_Department || null,
      payload.Grade || null,
      payload.Gender || null,
      payload.RM_EmpID || null,
      payload.business_id || null,
    ]
  );
  //   return rows[0][0]?.lastInsertedId;
};

const getUsersByCompany = (companyId, userId) => {
  return database.queryOne("CALL sp_getUsersList(?,?)", [companyId, userId]);
};

const updatePassword = async (userId, companyId, hashPass) => {
  await database.query("CALL sp_update_password(?, ?, ?)", [
    userId,
    companyId,
    hashPass,
  ]);
};

const getUserById = (companyId, userId) => {
  return database.queryOne("CALL sp_get_user_by_user_id(?, ?)", [
    companyId,
    userId,
  ]);
};

const checkedEmailRegistered = (email) => {
  return database.queryOne("CALL sp_check_email_registered(?)", [email]);
};
const updateUser = async (userData) => {
  await database.query("CALL sp_update_user(?,?,?,?,?,?,?,?,?,?)", [
    userData.Name,
    userData.Email,
    userData.designationId,
    userData.roleId,
    userData.department,
    userData.RM_EmpID,
    userData.company_id,
    userData.userId,
    "u",
    userData.business_id || null,
  ]);
};

const checkUserExist = (userID) => {
  return database.queryOne(`CALL sp_check_user_exists(?)`, [userID]);
};
const updateEmailVerified = (userId, userDetails) => {
  return database.query("CALL sp_update_email_verified(?, ?)", [
    userId,
    userDetails.companyId,
  ]);
};
const deactiveUser = (userId, userDetails) => {
  return database.queryOne("CALL sp_deactivate_user(?, ?)", [
    userId,
    userDetails.companyId,
  ]);
};
const getUserPassword = (userDetails) => {
  return database.query("CALL sp_get_user_password(?, ?)", [
    userDetails.user_id,
    userDetails.companyId,
  ]);
};

const updateUserPassword = (userDetails, hashPass) => {
  return database.query("CALL sp_update_user_password(?, ?, ?)", [
    userDetails.user_id,
    userDetails.companyId,
    hashPass,
  ]);
};
const getUserByEmail = (to) => {
  return database.query(`CALL sp_get_user_id_by_email(?,?)`, [to, 1]);
};
const insertUserVerification = (lastInsertedId, uniqueString) => {
  return database.query("CALL sp_insert_user_verification(?, ?, ?)", [
    lastInsertedId,
    uniqueString,
    Date.now() + 21600000,
  ]);
};

const getRoleById = (roleId, userDetails) => {
  return database.queryOne("CALL sp_GetRoleById(?,?)", [
    roleId,
    userDetails.companyId,
  ]);
};
const getRmnameByCompany = (userDetails) => {
  return database.queryOne("CALL sp_get_RMName_by_company(?)", [
    userDetails.companyId,
  ]);
};
const getPageAndModule = (roleId, userDetails) => {
  return database.queryOne("CALL sp_getPagesAndModules(?,?)", [
    roleId,
    userDetails.created_by,
  ]);
};
module.exports = {
  getRoles,
  createRole,
  updateRole,
  getExistingRoles,
  deactivateRoles,
  deleteRole,
  checkRoleAssigned,
  createUser,
  getUsersByCompany,
  updatePassword,
  getUserById,
  updateUser,
  checkedEmailRegistered,
  checkUserExist,
  updateEmailVerified,
  deactiveUser,
  getUserPassword,
  updateUserPassword,
  getUserByEmail,
  insertUserVerification,
  getRoleById,
  getRmnameByCompany,
  getPageAndModule,
};
