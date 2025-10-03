const database = require("../BaseModel");
const insertUpdateLease = (payload, userDetails) => {
  const {
    nameOfProp,
    address,
    propType,
    entity,
    toaStartDate,
    toaEndDate,
    lipStartDate,
    lipEndDate,
    noticePeriod,
    usableArea,
    chargableArea,
    depositAmt,
    parking,
    propTax,
    rent_details,
    id,
    responsibility,
    rentFree,
    efficiency,
    renewalTerm,
  } = payload;
  const { user_id } = userDetails;

  const isAllNull =
    Array.isArray(rent_details) &&
    rent_details.every(
      (item) =>
        item.fromDate === null &&
        item.toDate === null &&
        item.amount === null &&
        item.rate === null
    );
  const formatJson = JSON.stringify(isAllNull ? [] : rent_details);

  return database.queryOne(
    "CALL ambit_amc_office_lease_insert_update(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
    [
      user_id,
      nameOfProp,
      address,
      propType,
      entity,
      toaStartDate,
      toaEndDate,
      lipStartDate,
      lipEndDate,
      noticePeriod,
      usableArea,
      chargableArea,
      depositAmt,
      parking,
      propTax,
      formatJson,
      id,
      responsibility,
      rentFree,
      efficiency,
      renewalTerm,
    ]
  );
};

const getLeaseDetails = (payload, userDetails) => {
  const { id, entity, propType } = payload;
  const { user_id, role_name } = userDetails;

  return database.queryOne(
    "CALL ambit_amc_office_lease_get_details(?,?,?,?,?)",
    [user_id, role_name, id || null, entity || null, propType || null]
  );
};

const deletelease = (payload, userDetails) => {
  const { user_id } = userDetails;

  return database.queryOne("CALL ambit_amc_office_lease_delete_details(?,?)", [
    payload,
    user_id,
  ]);
};
module.exports = { insertUpdateLease, getLeaseDetails, deletelease };
