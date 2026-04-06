// Load environment variables
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { connectMongoDB, connectMySQL } = require('./config/db');

// Connect to Databases
connectMongoDB();
connectMySQL();

const app = express();

// Middleware
app.use(cors({
  origin: true,
  credentials: true,
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/products', require('./routes/productRoutes'));

// Root route
app.get('/', (req, res) => {
  res.send('MERN Dual Database Backend Running! 🚀');
});

// Error Handling Middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send({ message: 'Internal Server Error' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`📡 Backend server running on port ${PORT}`);
});
