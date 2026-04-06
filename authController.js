const User = require('../models/User'); // MongoDB Model
const { getMySQLPool } = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Register a new user (Save to both MongoDB and MySQL)
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const pool = getMySQLPool();

    // 1. Check if user exists in MySQL
    const [existingMySQL] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    if (existingMySQL.length > 0) {
      return res.status(400).json({ message: 'User already exists in MySQL' });
    }

    // 2. Check if user exists in MongoDB
    const existingMongo = await User.findOne({ email });
    if (existingMongo) {
      return res.status(400).json({ message: 'User already exists in MongoDB' });
    }

    // 3. Hash password for MySQL
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 4. SAVE TO MYSQL (WAMP)
    await pool.query(
      'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
      [name, email, hashedPassword]
    );
    console.log(`✅ Saved to MySQL: ${email}`);

    // 5. SAVE TO MONGODB
    // Mongoose will automatically hash it using the hook in models/User.js
    const newUser = await User.create({
      name,
      email,
      password 
    });
    console.log(`✅ Saved to MongoDB: ${email}`);

    res.status(201).json({
      id: newUser._id,
      name: newUser.name,
      email: newUser.email,
      token: generateToken(newUser._id)
    });

  } catch (error) {
    console.error('❌ Dual Registration Error:', error.message);
    res.status(500).json({ message: error.message });
  }
};

// Login user (Checks MySQL as primary)
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const pool = getMySQLPool();

    // Find in MySQL
    const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    const user = users[0];

    if (user && (await bcrypt.compare(password, user.password))) {
      const token = generateToken(user.id);
      console.log(`🔐 MySQL Login Successful: ${user.name}`);
      res.json({
        id: user.id,
        name: user.name,
        email: user.email,
        token: token
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    console.error('❌ Login Error:', error.message);
    res.status(500).json({ message: error.message });
  }
};

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

module.exports = { registerUser, loginUser };
