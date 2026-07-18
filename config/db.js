const mysql = require("mysql2/promise");
require("dotenv").config();

// Create connection without selecting database first to avoid "Unknown database" errors
const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
});

// Helper function to initialize database and tables automatically
async function initializeDatabase() {
  let connection;
  try {
    connection = await pool.getConnection();
    const dbName = process.env.DB_NAME || "ac_quotation_db";
    
    // Create DB if not exists
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\`;`);
    
    // Select the DB
    await connection.query(`USE \`${dbName}\`;`);
    
    // Create Leads table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS \`leads\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`name\` VARCHAR(255) NOT NULL,
        \`phone_number\` VARCHAR(20) NOT NULL,
        \`address\` TEXT NOT NULL,
        \`requirement\` TEXT,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      );
    `);
    
    // Create Services table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS \`services\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`lead_id\` INT NOT NULL,
        \`service_date\` DATE NOT NULL,
        \`next_service_date\` DATE NOT NULL,
        \`description\` TEXT NOT NULL,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (\`lead_id\`) REFERENCES \`leads\`(\`id\`) ON DELETE CASCADE
      );
    `);
    
    // Create Estimations and Bills table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS \`estimations_bills\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`type\` ENUM('estimation', 'bill') NOT NULL,
        \`client_name\` VARCHAR(255) NOT NULL,
        \`phone_number\` VARCHAR(20) NOT NULL,
        \`address\` TEXT NOT NULL,
        \`requirement\` TEXT,
        \`total_cost\` DECIMAL(10, 2) DEFAULT 0.00,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      );
    `);
    
    // Create Estimation/Bill Items table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS \`estimation_items\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`estimation_id\` INT NOT NULL,
        \`part_name\` VARCHAR(255) NOT NULL,
        \`price\` DECIMAL(10, 2) NOT NULL,
        \`quantity\` INT NOT NULL,
        \`unit\` VARCHAR(20) DEFAULT 'Nos',
        \`cost\` DECIMAL(10, 2) NOT NULL,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (\`estimation_id\`) REFERENCES \`estimations_bills\`(\`id\`) ON DELETE CASCADE
      );
    `);

    // Safe auto-migration: Add column to existing database if not exists
    try {
      await connection.query("ALTER TABLE `estimation_items` ADD COLUMN `unit` VARCHAR(20) DEFAULT 'Nos';");
    } catch (e) {
      // Column likely already exists, safe to ignore error
    }
    
    console.log(`Database "${dbName}" and all tables initialized successfully!`);
  } catch (error) {
    console.error("Database auto-initialization failed:", error);
  } finally {
    if (connection) connection.release();
  }
}

// Automatically run initialization
initializeDatabase();

// Export a proxy wrapper that ensures the database is selected for every connection/query
const db = {
  query: async (sql, params) => {
    const connection = await pool.getConnection();
    try {
      const dbName = process.env.DB_NAME || "ac_quotation_db";
      await connection.query(`USE \`${dbName}\`;`);
      const result = await connection.query(sql, params);
      return result;
    } finally {
      connection.release();
    }
  },
  getConnection: async () => {
    const connection = await pool.getConnection();
    const dbName = process.env.DB_NAME || "ac_quotation_db";
    await connection.query(`USE \`${dbName}\`;`);
    return connection;
  }
};

module.exports = db;
