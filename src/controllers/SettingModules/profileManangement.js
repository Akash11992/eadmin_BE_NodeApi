const {getProfile, editProfiles} = require("../../models/SettingModule/profileManagement");

const getProfileOverview = async (req, res, next) => {
  const userDetails = req.user;
  const result = await getProfile(userDetails.user_id);
  console.log(result,"result")
  return {
    statusCode: 200,
    message: "User overview !",
    data: result[0],
  };
};

const editProfile = async (req, res, next) => {
  const userDetails = req.user;
  const payload = req.body;
  const rowList = await editProfiles(payload, userDetails);
  return {
    statusCode: 200,
    message: "Profile edited successfully !",
    data: rowList[0],
  };
};

module.exports = {
  getProfileOverview,
  editProfile,
};
