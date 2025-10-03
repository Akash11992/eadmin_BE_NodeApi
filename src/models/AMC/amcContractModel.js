const database = require("../BaseModel");

const insertUpdateContract = (payload, userDetails) => {
  const {
    vendor,
    startDate,
    endDate,
    serviceType,
    remark,
    id,
  } = payload;
  const { user_id } = userDetails;

  return database.queryOne(
    "CALL ambit_amc_contract_insert_update(?,?,?,?,?,?,?)",
    [
      user_id,
      vendor,
      startDate,
      endDate,
      serviceType,
      remark,
      id,
    ]
  );
};

const getContractDetails = (payload, userDetails) => {
  const { vendor, serviceType, id } = payload;
  const { role_name, user_id } = userDetails;

  return database.queryOne("CALL ambit_amc_contract_get_details(?,?,?,?,?)", [
    user_id,
    role_name,
    vendor || null,
    serviceType || null,
    id,
  ]);
};
const deleteContract = (payload, userDetails) => {
  const { user_id } = userDetails;

  return database.queryOne("CALL ambit_amc_contract_delete_details(?,?)", [
    payload,
    user_id,
  ]);
};
module.exports = { insertUpdateContract, getContractDetails, deleteContract };
