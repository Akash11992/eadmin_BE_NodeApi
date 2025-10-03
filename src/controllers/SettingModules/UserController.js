const UserModel = require("../../models/SettingModule/userRole");
const ValidationException = require("../../../exceptions/validationException");
const UnauthorizedException = require("../../../exceptions/unAuthorizedException");
const bcrypt = require("bcryptjs/dist/bcrypt");

exports.GetRoles = async (req, res, next) => {
  const userDetails = req.user;
  const groupName = userDetails.is_group_company
    ? userDetails.group_name
    : null;
  const roles = await UserModel.getRoles(groupName, userDetails.companyId);
  if (!roles || roles.length === 0) {
    throw new ValidationException("No Roles Found!");
  }

  return { statusCode: 200, message: "Roles Fetched!", data: roles };
};

exports.CreateRoles = async (req, res, next) => {
  const userDetails = req.user;
  const { roleName, description, companyIds } = req.body;
  const promises = companyIds.map((companyId) =>
    UserModel.createRole(
      roleName,
      description,
      companyId,
      userDetails.group_name,
      userDetails.user_id
    )
  );
  const results = await Promise.all(promises);
  const failedInserts = results.filter((result) => result.affectedRows === 0);

  if (failedInserts.length > 0) {
    throw new ValidationException(
      `${failedInserts.length} Role(s) Already Exists!`
    );
  }

  return { statusCode: 200, message: "Roles Added Successfully!" };
};

exports.UpdateRoles = async (req, res, next) => {
  const userDetails = req.user;
  const { roleName, description, companyIds, commonRoleId } = req.body;

  for (const companyId of companyIds) {
    await UserModel.updateRole(
      userDetails.user_id,
      roleName,
      description,
      companyId,
      userDetails.group_name,
      commonRoleId
    );
  }

  const existingRoles = await UserModel.getExistingRoles(commonRoleId);
  const existingCompanyIds = existingRoles.map((role) => role.company_id);
  const inactiveCompanyIds = existingCompanyIds.filter(
    (id) => !companyIds.includes(id)
  );

  if (inactiveCompanyIds.length > 0) {
    const inactiveIdsString = inactiveCompanyIds.join(",");
    await UserModel.deactivateRoles(commonRoleId, inactiveIdsString);
  }

  return { message: "Roles updated/inserted successfully!" };
};
exports.DeleteRoles = async (req, res, next) => {
  const userDetails = await req.user;
  const roleId = req.body.roleId;
  const companyId = userDetails.companyId;
  const userRoleRows = await UserModel.checkRoleAssigned(roleId, companyId);
  const isRoleAssigned = userRoleRows[0].response;

  // If the role is assigned, prevent deletion
  if (isRoleAssigned != 0) {
    throw new ValidationException(
      "This role is assigned to one or more users so cannot be deleted."
    );
  }

  const [roleRow] = await UserModel.deleteRole(roleId, companyId);
  const affectedRows = roleRow.affected_rows;
  if (affectedRows == 0) {
    throw new ValidationException("No such Role Exists!");
  }

  return {
    message: "Role Deleted Successfully!",
  };
};

exports.CreateUser = async (req, res, next) => {

  let apiurl = `${process.env.PROTOCOL}://${req.get("host")}/api/`;

  const userDetails = req.user;
  // Check if email is already registered
  const rowFindUser = await UserModel.checkedEmailRegistered(req.body.email);

  if (rowFindUser?.length > 0) {
    throw new ValidationException("Email is already registered!");
  }
  const hashPass = await bcrypt.hashSync(req.body.Password, 12);
  const payload = req.body;
  // Execute stored procedure
  const rows = await UserModel.createUser(payload, hashPass, userDetails);
  if (rows.result == 1) {
    throw new ValidationException("Username Already exists!");
  }
  const lastInsertedId = rows[0]?.lastInsertedId;
  if (lastInsertedId) {
    await sendMailVerificationMail(
      req.body.Email,
      "Email Verification From E-Ambit Admin!",
      lastInsertedId,
      req.body.Name,
      apiurl
    );
  }

  return {
    message: "User has been created",
    Data: { lastInsertedId },
    success: true,
  };
};

exports.GetUserByCompany = async (req, res, next) => {
  const userDetails = req.user;

  const rowFindUsername = await UserModel.getUsersByCompany(
    userDetails.companyId,
    userDetails.user_id
  );

  return {
    message: "User list fetched!",
    data: rowFindUsername,
  };
};

exports.UpdatePassword = async (req, res, next) => {
  const userDetails = await verifyJwt(req);
  const hashPass = await bcrypt.hashSync(req.body.password, 12);
  await UserModel.updatePassword(
    req.body.userId,
    userDetails.companyId,
    hashPass
  );
  return {
    message: "User Password updated!",
  };
};

exports.GetUserByUserId = async (req, res, next) => {
  const userDetails = req.user;
  // Call the stored procedure
  const rowFindUser = await UserModel.getUserById(
    userDetails.companyId,
    req.body.userId
  );
  return {
    message: "User fetched!",
    data: rowFindUser, // Extracting first result set
  };
};

exports.UpdateUser = async (req, res, next) => {
  const userDetails = req.user;
  let userId = null;
  let userEmail = null;
  const payload = req.body;
  const userExists = await UserModel.checkUserExist(req.body.userId);
  if (userExists.userId !== null) {
    userId = userExists[0].userId;
    userEmail = userExists.userEmail;
  } else {
    throw new UnauthorizedException("User not found");
  }
  await UserModel.updateUser(payload);
  if (userEmail !== req.body.Email) {
    await UserModel.updateEmailVerified(userId, userDetails.companyId);
    // await sendMailVerificationMail(req.body.Email,'Email Verification From E-Ambit Admin!',req.body.userId,req.body.Name,apiurl)
  }
  return {
    statusCode: 200,
    message: "User has been Updated",
    success: true,
  };
};

exports.DeleteUser = async (req, res, next) => {
  const userDetails = req.user;
  await UserModel.deactiveUser(req.body.userId, userDetails.companyId);

  return {
    statusCode: 200,
    message: "User has been deleted",
  };
};

exports.UpdateSelfPassword = async (req, res, next) => {
  const userDetails = req.user;
  const [userRow] = await UserModel.getUserPassword(userDetails);

  if (userRow.length == 0) {
    throw new UnauthorizedException("No such user found.");
  }

  const passMatch = await bcrypt.compare(
    req.body.oldPassword,
    userRow[0].password
  );
  if (!passMatch) {
    throw new ValidationException("Incorrect old password.");
  }

  const hashPass = await bcrypt.hashSync(req.body.newPassword, 12);
  await UserModel.updateUserPassword(userDetails, hashPass);

  return {
    message: "Password changed successfully!",
  };
};

const sendMailVerificationMail = async (
  to,
  description,
  userId,
  name,
  apiurl
) => {
  const lastId = getUserByEmail(to);

  const currentUrl = apiurl;
  const uniqueString = uuidv4() + userId;
  const lastInsertedId = lastId[0][0].lastInsertedId;
  await UserModel.insertUserVerification(lastInsertedId, uniqueString);
  await axios.post(process.env.USER_VERIFICATION_EMAIL, {
    subject: "Email Verification From E-Ambit!",
    to: to,
    user_name: name,
    currentUrl: currentUrl,
    userId: lastInsertedId,
    uniqueString: uniqueString,
  });
};

exports.GetRoleById = async (req, res, next) => {
  const userDetails = req.user;
  if (!req.body.roleId) {
    return {
      message: "Invalid request",
    };
  }
  const rows = await getRoleById(req.body.roleId, userDetails);
  return {
    message: "Role fetched Successully!",
    Data: rows,
    success: true,
  };
};

exports.GetRMNameBycompanyId = async (req, res, next) => {
  const userDetails = req.user;
  const rows = await UserModel.getRmnameByCompany(userDetails);
  return {
    statusCode: 201,
    message: "RMName fetched Successully!",
    Data: rows,
    success: true,
  };
};

exports.getPagesAndModulesByRole = async (req, res, next) => {
  const userDetails = req.user;
  const { roleId } = req.body;
  const rows = await UserModel.getPageAndModule(roleId, userDetails);
  return {
    statusCode: 201,
    message: "PagesAndModules fetched Successully!",
    Data: rows[0],
    success: true,
  };
};
