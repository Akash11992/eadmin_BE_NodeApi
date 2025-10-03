const mysql = require("mysql2/promise");
const sql = require("mssql");
require("dotenv").config();

const createMySQLPool = () => {

  return mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });
};

// SQL Server Connection Configuration
const createSQLServerConnection = async () => {
  const hrmsDbConfig = {
    user: process.env.HRMS_DB_USER,
    password: process.env.HRMS_DB_PASSWORD,
    server: process.env.HRMS_DB_SERVER,
    database: process.env.HRMS_DB_DATABASE,
    connectionTimeout: 30000,
    pool: {
      max: 10,
      min: 0,
      idleTimeoutMillis: 30000,
    },
    authentication: {
      type: "default",
    },
    options: {
      encrypt: false,
      trustServerCertificate: true,
    },
    port: 62365, // Default MSSQL port
  };

  try {
    const pool = await sql.connect(hrmsDbConfig);
    console.log("Connected to SQL Server successfully");
    return pool; // Return the pool object for executing queries
  } catch (err) {
    console.error("Error connecting to SQL Server:", err);
    throw err;
  }
};

const mysqlPool = createMySQLPool();

module.exports = {
  mysqlPool,
  createSQLServerConnection,
};