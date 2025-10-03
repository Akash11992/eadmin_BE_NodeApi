const database = require("../BaseModel");

const getDropdown = (payload) => {
  const { type, id } = payload;
console.log(payload,"g")
  return database.queryOne("CALL ambit_amc_all_dropdown(?,?)", [type, id]);
};

const insertUpdateMumAdmin = (payload, userDetails) => {
  const {
    vendor,
    equip_details,
    entity,
    type,
    service_sch,
    paymentTerm,
    budget_details,
    ref_id,
    location
  } = payload;
  const { companyId, role_name, user_id } = userDetails;
  const jsonObject = JSON.stringify(budget_details);

  return database.queryOne(
    "CALL ambit_amc_insert_update_mum_admin(?,?,?,?,?,?,?,?,?,?,?,?)",
    [
      companyId,
      vendor,
      equip_details,
      entity,
      type,
      service_sch,
      paymentTerm,
      jsonObject,
      ref_id,
      user_id,
      role_name,
      location
    ]
  );
};

const getmumAdminDetails = (payload) => {
  const { id, type, service_sch,startdate,enddate } = payload;

  return database.queryOne("CALL ambit_amc_mum_admin_get_details(?,?,?,?,?)", [
    id,
    type || null,
    service_sch || null,
    startdate || null,
    enddate || null
  ]);
};

const deleteMumAdmin = (payload, userDetails) => {
  const { user_id } = userDetails;

  return database.queryOne("CALL ambit_amc_mum_admin_delete(?,?)", [
    payload,
    user_id,
  ]);
};
module.exports = {
  getDropdown,
  insertUpdateMumAdmin,
  getmumAdminDetails,
  deleteMumAdmin,
};
