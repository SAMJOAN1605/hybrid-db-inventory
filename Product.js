const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    product_name: {type: String, required: true},
    price: {type: Number, required: true},
    description: {type: String},
    category: {type: String},
}, { timestamps: true});

module.exports = mongoose.model('Product', productSchema);