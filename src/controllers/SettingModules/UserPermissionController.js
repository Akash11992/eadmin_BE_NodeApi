const ValidationException = require("../../../exceptions/validationException");
const UserPermission = require("../../models/SettingModule/UserPermission");

const findById = async (req, res, next) => {
  const { form_ids, role_ids } = req.body;
  const permission = await UserPermission.findById(form_ids, role_ids);

  if (!permission || !permission[0]) {
    throw new ValidationException("No permissions found!");
  }

  // Preprocess the permission data to replace null with 0
  permission[0].forEach((item) => {
    Object.keys(item).forEach((key) => {
      if (item[key] === null) {
        item[key] = 0;
      }
    });
  });

  if (permission[0][0]?.response === "fail") {
    throw new ValidationException(
      "User Permission does not exist with this company!"
    );
  }

  return {
    data: permission[0],
    message: "User Permissions fetched successfully!",
    count: permission[1]?.[0]?.count || 0,
  };
};

const findCount = async (req, res, next) => {
  const { role_data } = req.body;

  if (!role_data) {
    throw new ValidationException("Please provide role_id");
  }

  const permission = await UserPermission.findCount(role_data);

  if (permission[0][0]?.response === "fail") {
    throw new ValidationException(
      "Permission does not exist with this company!"
    );
  }

  return {
    message: "Permissions Count fetched successfully!",
    count: permission[0],
  };
};

const permissionById = async (req, res, next) => {
  const userDetails = req.user;
  const { role_id } = req.body;

  const permission = await UserPermission.permissionById(
    role_id,
    userDetails.companyId
  );

  if (permission[0][0]?.response === "fail") {
    throw new ValidationException(
      "Permission does not exist with this company!"
    );
  }

  // Format the response
  const data = permission[0];
  const result = {};

  data.forEach((record) => {
    const formName = record.form_name.replace(/ /g, "_");
    result[formName] = {
      view: record.is_view === 1,
      create: record.is_create === 1,
      update: record.is_update === 1,
      delete: record.is_delete === 1,
      import: record.is_import === 1,
      export: record.is_export === 1,
      field: record.is_field === 1,
    };
  });

  return {
    data: result,
    message: "Permissions fetched successfully!",
    count: permission[1][0].count,
  };
};

const permissionByRoleIdForDisplay = async (req, res, next) => {
  const userDetails = req.user;
  const { role_id } = req.body;

  const permission = await UserPermission.permissionById(
    role_id,
    userDetails.companyId
  );

  if (permission[0][0]?.response === "fail") {
    throw new ValidationException(
      "Permission does not exist with this company!"
    );
  }

  // Format the response
  const data = permission[0];
  const result = {};

  data.forEach((record) => {
    const formName = record.form_name.replace(/ /g, "_");
    result[formName] = {
      view: record.is_view === 1,
      create: record.is_create === 1,
      update: record.is_update === 1,
      delete: record.is_delete === 1,
      import: record.is_import === 1,
      export: record.is_export === 1,
      field: record.is_field === 1,
    };
  });

  return {
    data: result,
    message: "Permissions fetched successfully!",
    count: permission[1][0].count,
  };
};

const create = async (req, res, next) => {
  const userDetails = req.user;
  const new_permission = req.body;

  if (req.body.constructor === Object && Object.keys(req.body).length === 0) {
    throw new ValidationException("Please provide all required fields");
  }

  const requiredFields = ["form_id", "role_id"];
  const missingFields = requiredFields.filter(
    (field) => req.body[field] === undefined
  );
  if (missingFields.length > 0) {
    throw new ValidationException(`Please provide ${missingFields.join(", ")}`);
  }

  const permission = await UserPermission.create(new_permission, userDetails);

  if (permission[0][0].response === "fail") {
    throw new ValidationException(
      "This permission details already exist with this company id!"
    );
  } else if (permission[0][0].response === "updated") {
    return {
      message: "This permission details updated successfully!",
    };
  } else {
    return {
      statusCode: 200,
      message: "This permission details added successfully!",
    };
  }
};

const update = async (req, res, next) => {
  const userDetails = req.user;

  if (!req.body || typeof req.body !== "object") {
    throw new ValidationException("Invalid payload format.");
  }

  const { moduleType, pageType, ...permissions } = req.body;

  if (Object.keys(permissions).length === 0) {
    throw new ValidationException("No permission data provided.");
  }

  for (const [formId, permission] of Object.entries(permissions)) {
    if (isNaN(formId)) continue;

    const requiredFields = [
      "is_view",
      "is_create",
      "is_update",
      "is_delete",
      "is_import",
      "is_export",
    ];

    const missingFields = requiredFields.filter(
      (field) => permission[field] === undefined
    );

    if (missingFields.length > 0) {
      throw new ValidationException(
        `Missing fields for form ID ${formId}: ${missingFields.join(", ")}`
      );
    }

    await UserPermission.update(
      parseInt(formId),
      req.body.role_id,
      userDetails,
      permission
    );
  }

  return {
    statusCode: 200,
    message: "User permission details updated successfully!",
  };
};

const getForms = async (req, res, next) => {
  const forms = await UserPermission.getForms(req.body.module_ids);

  return {
    data: forms[0],
    message: "Forms fetched successfully!",
  };
};

const getModules = async (req, res, next) => {
  const modules = await UserPermission.getModules();

  return {
    data: modules[0],
    message: "Modules fetched successfully!",
    count: modules[1][0].count,
  };
};

module.exports = {
  getModules,
  getForms,
  update,
  create,
  permissionByRoleIdForDisplay,
  permissionById,
  findCount,
  findById,
};
