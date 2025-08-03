const mongoose = require('mongoose');

const cartSchema = new mongoose.Schema({
  email: String,
  items: [
    {
      name: String,
      price: Number,
    },
  ],
});

module.exports = mongoose.model('Cart', cartSchema);
