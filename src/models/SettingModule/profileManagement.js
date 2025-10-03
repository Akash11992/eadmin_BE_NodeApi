const database = require("../BaseModel");

const getProfile = async (userID) => {
  return database.query("CALL ambit_get_profile(?)", [userID]);
};

const editProfiles = async (payload,userDetails) => {
  return database.query("call sp_update_registered_user(?,?,?,?)", [
    userDetails.email,
    payload.name,
    payload.phone,
    userDetails.user_id,
  ]);
};
module.exports = { getProfile,editProfiles };
