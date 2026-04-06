const Product = require('../models/Product');
const { connectMySQL } = require('../config/db');

// Get all products from MongoDB
const getProducts = async (req, res) => {
  try {
    const products = await Product.find({});
    console.log(`✅ Successfully fetched ${products.length} products from MongoDB`);
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get single product from MySQL by ID
const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const mysqlConn = await connectMySQL();
    
    console.log(`🔍 Searching for Product ID: ${id} in MySQL...`);
    const [rows] = await mysqlConn.query('SELECT * FROM products WHERE id = ?', [id]);

    if (rows.length === 0) {
      console.log(`❌ Product ID: ${id} not found in MySQL`);
      return res.status(404).json({ message: 'Product not found in MySQL' });
    }

    console.log(`✅ Successfully fetched product details from MySQL: ${rows[0].product_name}`);
    res.json(rows[0]);
  } catch (error) {
    console.error(`❌ MySQL Query Error: ${error.message}`);
    res.status(500).json({ message: error.message });
  }
};

// Create product (Stored in MongoDB + MySQL for specific fetching)
const createProduct = async (req, res) => {
  try {
    console.log('📬 Incoming Create Request Body:', req.body);
    const { product_name, name, price, description, category } = req.body;
    
    // Normalize field names
    const finalName = product_name || name;
    
    if (!finalName || !price) {
      return res.status(400).json({ message: 'Product name and Price are required' });
    }

    // 1. Create in MongoDB (Full List)
    const newProduct = new Product({ 
      product_name: finalName, 
      price, 
      description, 
      category 
    });
    const savedProduct = await newProduct.save();
    console.log(`✅ [MongoDB] Product saved: ${savedProduct.product_name} (_id: ${savedProduct._id})`);

    // 2. Insert into MySQL (For ID-based fetching)
    console.log('🔄 Connecting to MySQL for sync...');
    const mysqlConn = await connectMySQL();
    const [result] = await mysqlConn.query(
      'INSERT INTO products (product_name, price, description) VALUES (?, ?, ?)',
      [finalName, price, description]
    );

    console.log(`✅ [MySQL] Product saved: ${finalName} (insertId: ${result.insertId})`);
    
    res.status(201).json({
      message: 'Product created successfully in both MongoDB and MySQL',
      mongo_data: savedProduct,
      mysql_id: result.insertId
    });
  } catch (error) {
    console.error(`❌ [CRUD Error] Final Catch: ${error.message}`);
    res.status(500).json({ message: error.message });
  }
};

// Update product (MongoDB and MySQL)
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { product_name, price, description } = req.body;

    // 1. Update in MongoDB by finding matching name
    const mongoUpdated = await Product.findOneAndUpdate({ product_name: product_name }, { price, description }, { new: true });
    
    // 2. Update in MySQL by ID
    const mysqlConn = await connectMySQL();
    await mysqlConn.query(
      'UPDATE products SET product_name = ?, price = ?, description = ? WHERE id = ?',
      [product_name, price, description, id]
    );

    console.log(`🔄 Updated Product ID ${id} in MySQL and synced with MongoDB`);
    res.json({ message: 'Product updated in both databases' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete product
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const mysqlConn = await connectMySQL();
    
    // Get product from MySQL first to know the name for MongoDB deletion
    const [rows] = await mysqlConn.query('SELECT product_name FROM products WHERE id = ?', [id]);
    if (rows.length > 0) {
      await Product.findOneAndDelete({ product_name: rows[0].product_name });
      console.log(`🗑️ Deleted ${rows[0].product_name} from MongoDB`);
    }

    await mysqlConn.query('DELETE FROM products WHERE id = ?', [id]);
    console.log(`🗑️ Deleted Product ID ${id} from MySQL`);

    res.json({ message: 'Product deleted from both databases' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
};
