const database = require("../BaseModel");

class UserPermission {
  constructor(permission) {
    this.formId = permission.form_id;
    this.roleId = permission.role_id;
    this.companyId = permission.company_id;
    this.isView = permission.is_view;
    this.isCreate = permission.is_create;
    this.isUpdate = permission.is_update;
    this.isDelete = permission.is_delete;
    this.isImport = permission.is_import;
    this.isExport = permission.is_export;
    this.isField = permission.is_field;
    this.createdBy = permission.created_by;
    this.updatedBy = permission.updated_by;
  }

  static async create(permission, userDetails, result) {
    let responses = []; // Store responses
    let formIds = permission.form_id;
    let roleIds = permission.role_id;
    for (let form_id of formIds) {
      for (let role of roleIds) {
        let sql =
          "CALL sp_create_role_mapping_with_forms(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);";
        let values = [
          form_id, // Use the current form_id in the loop
          role.roleId,
          role.companyId,
          permission.is_create,
          permission.is_update,
          permission.is_view,
          permission.is_delete,
          permission.is_import,
          permission.is_export,
          permission.is_field,
          userDetails.user_id,
        ];

        const rows = await database.query(sql, values);
        responses.push(rows[0][0].response); // Collect responses
      }
    }
    return responses;
  }

  static update(formId, roleId, userDetails, permission, result) {
    const sql =
      "CALL sp_role_mapping_withforms_update(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);";
    const values = [
      formId,
      roleId,
      userDetails.companyId,
      permission.is_view,
      permission.is_create,
      permission.is_update,
      permission.is_delete,
      permission.is_import,
      permission.is_export,
      permission.is_field,
      userDetails.user_id,
    ];

    return database.queryOne(sql, values);
  }

  static findById(formIds, roleIds) {
    const formIdsStr = formIds.join(",");
    const roleIdsStr = roleIds.map((role) => role.roleId).join(",");
    const companyIdsStr = roleIds.map((role) => role.companyId).join(",");
    return database.query("CALL sp_getRoleMappingWithForms(?, ?, ?);", [
      formIdsStr,
      roleIdsStr,
      companyIdsStr,
    ]);
  }

  static findCount(roleData, result) {
    const companyIds = roleData.map((item) => item.company_id).join(",");
    const roleIds = roleData.map((item) => item.roleId).join(",");
    return database.query("CALL sp_getConfigurePermissionsCount(?, ?);", [
      companyIds,
      roleIds,
    ]);
  }

  static permissionById(roleId, companyId, result) {
    return database.query("CALL sp_getUserPermission(?, ?);", [
      roleId,
      companyId,
    ]);
  }

  static getForms(moduleIds) {
    const moduleIdsStr = moduleIds.join(",");
    return database.query("CALL sp_get_forms_bymoduleid(?);", [moduleIdsStr]);
  }

  static getModules() {
    return database.query("CALL sp_get_module();");
  }
}

module.exports = UserPermission;
