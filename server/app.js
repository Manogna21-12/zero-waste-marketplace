const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');

const path = require('path');
require('dotenv').config();

const app = express();

// ✅ Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('✅ Connected to MongoDB'))
.catch(err => console.error('❌ DB Connection Error:', err));

// ✅ Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, '../public')));

// ✅ Mongoose Schemas
const cartItemSchema = new mongoose.Schema({
  name: String,
  price: Number
});

const cartSchema = new mongoose.Schema({
  email: { type: String, required: true },
  items: [cartItemSchema]
});

const productSchema = new mongoose.Schema({
  name: String,
  price: Number,
  description: String,
  sellerEmail: String,
  image: String
});

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: String
});

const Cart = mongoose.model('Cart', cartSchema);
const Product = mongoose.model('Product', productSchema);
const User = mongoose.model('User', userSchema);

// ✅ Serve HTML Pages
app.get('/', (req, res) => res.sendFile(path.join(__dirname, '../public/index.html')));
app.get('/login', (req, res) => res.sendFile(path.join(__dirname, '../public/login.html')));
app.get('/register', (req, res) => res.sendFile(path.join(__dirname, '../public/register.html')));
app.get('/cart', (req, res) => res.sendFile(path.join(__dirname, '../public/cart.html')));
app.get('/sell', (req, res) => res.sendFile(path.join(__dirname, '../public/sell.html')));
app.get('/contact', (req, res) => res.sendFile(path.join(__dirname, '../public/contact.html')));

// 🔐 Register Route
app.post('/register', async (req, res) => {
  const { email, password } = req.body;

  try {
    // Check if user already exists
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.json({ success: false, message: 'User already exists' });
    }

    // Create new user
    const newUser = new User({ email, password });
    await newUser.save();

    res.json({ success: true, message: 'User registered successfully' });

  } catch (err) {
    console.error('Error in registration:', err);
    res.json({ success: false, message: 'Registration failed', error: err.message });
  }
});


// 🔐 Login Route
app.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: "Email and password required" });
  }

  try {
    const user = await User.findOne({ email });
    if (!user || user.password !== password) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    res.json({ success: true, message: "Login successful" });
  } catch (err) {
    console.error("❌ Login error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// ✅ Cart APIs
app.post('/api/cart', async (req, res) => {
  const { email, items } = req.body;

  if (!email || !items) {
    return res.status(400).json({ success: false, message: "Missing email or items." });
  }

  try {
    let cart = await Cart.findOne({ email });

    if (cart) {
      cart.items = items;
    } else {
      cart = new Cart({ email, items });
    }

    await cart.save();
    res.json({ success: true, message: "Cart saved successfully." });
  } catch (err) {
    console.error("❌ Error saving cart:", err);
    res.status(500).json({ success: false, message: "Server error saving cart." });
  }
});

app.get('/api/cart', async (req, res) => {
  const email = req.query.email;

  if (!email) {
    return res.status(400).json({ success: false, message: 'Email required' });
  }

  try {
    const cart = await Cart.findOne({ email });
    res.json({
      success: true,
      items: cart ? cart.items : []
    });
  } catch (err) {
    console.error("❌ Error fetching cart:", err);
    res.status(500).json({ success: false, message: 'Server error fetching cart.' });
  }
});

app.post('/api/cart/clear', async (req, res) => {
  const { email } = req.body;
  if (!email) return res.json({ success: false, message: "Email required" });

  try {
    await Cart.updateOne({ email }, { $set: { items: [] } });
    res.json({ success: true });
  } catch (err) {
    console.error("❌ Error clearing cart:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// ✅ Product APIs
app.post('/api/sell', async (req, res) => {
  const { name, price, description, sellerEmail, image } = req.body;

  if (!name || !price || !sellerEmail) {
    return res.status(400).json({ success: false, message: "Missing required fields." });
  }

  try {
    const product = new Product({ name, price, description, sellerEmail, image });
    await product.save();
    res.json({ success: true, message: "Product listed for sale." });
  } catch (err) {
    console.error("❌ Error adding product:", err);
    res.status(500).json({ success: false, message: "Error listing product." });
  }
});

app.get('/api/products', async (req, res) => {
  try {
    const products = await Product.find();
    res.json({ success: true, products });
  } catch (err) {
    console.error("❌ Error fetching products:", err);
    res.status(500).json({ success: false, message: "Error fetching products." });
  }
});

// ✅ Server Start
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
