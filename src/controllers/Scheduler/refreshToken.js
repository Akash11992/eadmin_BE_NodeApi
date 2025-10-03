const {mysqlPool} = require("../../../config/db");
const axios = require('axios');
require('dotenv').config(); 
const jwt = require("jsonwebtoken");


const refreshToken = async (req, res, next) => {
  try {
    const email = req.params["email"];
console.log(email,"email");

    if (!email) {
      return res.status(400).json({ error: "Provide email !" });
    }

    const [rowList] = await mysqlPool.query(
      "SELECT email_id,oAuth_payload from tblmailbox where email_id=? and is_active=1",
      [email]
    );

    if (rowList.length == 0) {
      return res.status(400).json({ error: "No such email exists !" });
    }

    if (!rowList[0].oAuth_payload) {
      return res.status(400).json({ error: "Email not linked !" });
    }

    const prev_refresh_token = rowList[0].oAuth_payload.refreshToken;

    console.log("prev_refresh_token", prev_refresh_token);

    const response = await axios.post(
      `https://login.microsoftonline.com/${process.env.MICROSOFT_TENANT_ID}/oauth2/v2.0/token`,
      new URLSearchParams({
        client_id: process.env.MICROSOFT_CLIENT_ID,
        client_secret: process.env.MICROSOFT_SECRET,
        grant_type: "refresh_token",
        refresh_token: prev_refresh_token,
        // redirect_uri: 'https://mailblitz.cylsys.com/linkmail'
      }),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }
    );

    const { access_token, refresh_token, expires_in } = response.data;

    const decodedToken = jwt.decode(access_token);

    const newOauthPayload = {
      token: access_token,
      expiresIn: decodedToken.exp,
      refreshToken: refresh_token,
      expiryDate: formatDate(decodedToken.exp * 1000),
      expiryTime: formatTimestamp(decodedToken.exp * 1000),
    };

    await mysqlPool.query(
      "UPDATE tblmailbox SET action='u',oAuth_payload=? where email_id=?",
      [JSON.stringify(newOauthPayload), email]
    );

    return res
      .status(200)
      .json({
        token: access_token,
        expiresIn: decodedToken.exp * 1000,
        expiryDate: newOauthPayload.expiryDate,
        expiryTime: newOauthPayload.expiryTime,
      });
  } catch (error) {
    console.error("Error refreshing tokens", error);
    res.status(500).json({ error: "Failed to refresh tokens" });
  }
};

const formatDate = (timestamp) => {

  const date = new Date(timestamp);

  const padZero = (num) => (num < 10 ? '0' + num : num);

  const day = padZero(date.getDate());
  const month = padZero(date.getMonth() + 1);
  const year = date.getFullYear();
  const hours = padZero(date.getHours());
  const minutes = padZero(date.getMinutes());
  const seconds = padZero(date.getSeconds());

  return `${day}-${month}-${year}`;
};
const formatTimestamp = (timestamp) => {
  console.log("inside")
  const date = new Date(timestamp);

  const padZero = (num) => (num < 10 ? '0' + num : num);

  const day = padZero(date.getDate());
  const month = padZero(date.getMonth() + 1);
  const year = date.getFullYear();
  const hours = padZero(date.getHours());
  const minutes = padZero(date.getMinutes());
  const seconds = padZero(date.getSeconds());

  return `${hours}:${minutes}:${seconds}`;
};

module.exports = {
  refreshToken,
};
