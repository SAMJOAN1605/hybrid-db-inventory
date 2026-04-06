const mongoose = require('mongoose');
const mysql = require('mysql2/promise');

// Environment loaded in server.js

// MongoDB Connection
const connectMongoDB = async () => {
  try {
    const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
    if (!uri) {
      throw new Error("Neither MONGO_URI nor MONGODB_URI found in environment variables.");
    }
    const conn = await mongoose.connect(uri);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

let mysqlPool;

// MySQL Connection
const connectMySQL = async () => {
  try {
    // Initial connection to check/create database
    const connection = await mysql.createConnection({
      host: process.env.MYSQL_HOST,
      user: process.env.MYSQL_USER,
      password: process.env.MYSQL_PASSWORD,
    });

    console.log('🔄 Checking MySQL Database...');
    await connection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.MYSQL_DATABASE}`);
    await connection.end();

    // Create a pool for application use
    mysqlPool = mysql.createPool({
      host: process.env.MYSQL_HOST,
      user: process.env.MYSQL_USER,
      password: process.env.MYSQL_PASSWORD,
      database: process.env.MYSQL_DATABASE,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    console.log(`✅ MySQL Database '${process.env.MYSQL_DATABASE}' Ready with Pool!`);

    // Create users table if not exists
    const createUserTableQuery = `
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    await mysqlPool.query(createUserTableQuery);
    console.log('✅ MySQL Users Table ready!');

    // Create products table if not exists
    const createProductTableQuery = `
      CREATE TABLE IF NOT EXISTS products (
        id INT AUTO_INCREMENT PRIMARY KEY,
        product_name VARCHAR(255) NOT NULL,
        price DECIMAL(10, 2) NOT NULL,
        description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    await mysqlPool.query(createProductTableQuery);
    console.log('✅ MySQL Products Table ready!');
    
    return mysqlPool;
  } catch (error) {
    console.error(`❌ MySQL Connection Error: ${error.message}`);
    throw error;
  }
};

const getMySQLPool = () => {
  if (!mysqlPool) {
    throw new Error('MySQL Pool not initialized. Call connectMySQL first.');
  }
  return mysqlPool;
};

module.exports = { connectMongoDB, connectMySQL, getMySQLPool };
