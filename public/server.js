const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const {
  getDishes,
  getDishById,
  createOrder,
  getOrdersByUser,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  getPopularDishes,
  applyCoupon,
  registerUser,
  loginUser,
  getUserById,
  updateUserProfile
} = require('../database');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname)));

// ==================== AUTHENTICATION ROUTES ====================

// User Registration
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, phone, address } = req.body;
  
  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: 'Name, email and password are required' });
  }
  
  const result = await registerUser({ name, email, password, phone, address });
  if (result.success) {
    res.json({ success: true, user: result.user, message: 'Registration successful!' });
  } else {
    res.status(400).json({ success: false, message: result.message });
  }
});

// User Login
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required' });
  }
  
  const result = await loginUser(email, password);
  if (result.success) {
    res.json({ success: true, user: result.user, message: 'Login successful!' });
  } else {
    res.status(401).json({ success: false, message: result.message });
  }
});

// Get Current User
app.get('/api/auth/me/:userId', (req, res) => {
  const user = getUserById(parseInt(req.params.userId));
  if (user) {
    res.json({ success: true, user });
  } else {
    res.status(404).json({ success: false, message: 'User not found' });
  }
});

// Update User Profile
app.put('/api/auth/update/:userId', (req, res) => {
  const { name, phone, address } = req.body;
  const updatedUser = updateUserProfile(parseInt(req.params.userId), { name, phone, address });
  if (updatedUser) {
    res.json({ success: true, user: updatedUser, message: 'Profile updated successfully!' });
  } else {
    res.status(404).json({ success: false, message: 'User not found' });
  }
});

// ==================== API ROUTES ====================

// GET all dishes
app.get('/api/dishes', (req, res) => {
  const { category, sort, limit } = req.query;
  let dishes = getDishes();
  
  if (category && category !== 'all') {
    dishes = dishes.filter(dish => dish.category === category);
  }
  
  if (sort === 'price_asc') {
    dishes.sort((a, b) => a.price - b.price);
  } else if (sort === 'price_desc') {
    dishes.sort((a, b) => b.price - a.price);
  } else if (sort === 'popular') {
    dishes.sort((a, b) => b.ordersCount - a.ordersCount);
  }
  
  if (limit) {
    dishes = dishes.slice(0, parseInt(limit));
  }
  
  res.json({ success: true, dishes });
});

// GET single dish
app.get('/api/dishes/:id', (req, res) => {
  const dish = getDishById(parseInt(req.params.id));
  if (dish) {
    res.json({ success: true, dish });
  } else {
    res.status(404).json({ success: false, message: 'Dish not found' });
  }
});

// GET popular dishes
app.get('/api/popular', (req, res) => {
  const popular = getPopularDishes(6);
  res.json({ success: true, dishes: popular });
});

// POST create new order
app.post('/api/orders', (req, res) => {
  const { items, customerName, customerPhone, customerAddress, paymentMethod, couponCode, userId } = req.body;
  
  if (!items || !items.length || !customerName || !customerAddress) {
    return res.status(400).json({ success: false, message: 'Missing required fields' });
  }
  
  let discount = 0;
  if (couponCode) {
    const couponResult = applyCoupon(couponCode);
    if (couponResult.valid) {
      discount = couponResult.discount;
    }
  }
  
  const order = createOrder({
    items,
    customerName,
    customerPhone: customerPhone || 'Not provided',
    customerAddress,
    paymentMethod: paymentMethod || 'cash',
    discount,
    userId
  });
  
  res.json({ success: true, order, message: 'Order placed successfully!' });
});

// GET user's orders
app.get('/api/orders/user/:userId', (req, res) => {
  const orders = getOrdersByUser(parseInt(req.params.userId));
  res.json({ success: true, orders });
});

// GET all orders (admin)
app.get('/api/orders/all', (req, res) => {
  const orders = getAllOrders();
  res.json({ success: true, orders });
});

// GET single order
app.get('/api/orders/:id', (req, res) => {
  const order = getOrderById(req.params.id);
  if (order) {
    res.json({ success: true, order });
  } else {
    res.status(404).json({ success: false, message: 'Order not found' });
  }
});

// PUT update order status
app.put('/api/orders/:id/status', (req, res) => {
  const { status } = req.body;
  const order = updateOrderStatus(req.params.id, status);
  if (order) {
    res.json({ success: true, order });
  } else {
    res.status(404).json({ success: false, message: 'Order not found' });
  }
});

// POST validate coupon
app.post('/api/validate-coupon', (req, res) => {
  const { code } = req.body;
  const result = applyCoupon(code);
  res.json(result);
});

// Serve frontend
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Food Delivery Server running on http://localhost:${PORT}`);
  console.log(`📊 API endpoints available:`);
  console.log(`   - POST /api/auth/register - User registration`);
  console.log(`   - POST /api/auth/login - User login`);
  console.log(`   - GET /api/dishes - Get all dishes`);
  console.log(`   - POST /api/orders - Place order`);
});