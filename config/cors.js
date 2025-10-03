const cors = require('cors');

const corsOptions = {
  origin: [
    "http://localhost:3000",
    "https://eadminadmindev.cylsys.com",
    "https://eadminadminuat.cylsysuat.com"
  ],
  credentials: true,
};

module.exports = cors(corsOptions);
