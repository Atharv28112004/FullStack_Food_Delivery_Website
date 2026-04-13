// In-memory database simulation with proper user management
const bcrypt = require('bcrypt');

const dishes = [
  { id: 1, name: "🔥 Truffle Margherita", category: "pizza", price: 14.99, img: "https://images.unsplash.com/photo-1604382355076-af4b0eb60143?w=400&h=300&fit=crop", desc: "San Marzano tomatoes, fresh mozzarella, basil, truffle oil drizzle.", rating: 4.9, ordersCount: 342, available: true },
  { id: 2, name: "🍗 Spicy Peri-Peri Chicken", category: "chicken", price: 18.49, img: "https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?w=400&h=300&fit=crop", desc: "Grilled chicken thighs, African peri-peri glaze, herb rice.", rating: 4.8, ordersCount: 278, available: true },
  { id: 3, name: "🥗 Rainbow Veggie Bowl", category: "vegan", price: 12.99, img: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop", desc: "Quinoa, avocado, roasted beets, kale, tahini-maple dressing.", rating: 4.7, ordersCount: 195, available: true },
  { id: 4, name: "🍔 Double Cheese Burger", category: "burger", price: 16.99, img: "https://images.unsplash.com/photo-1551782450-17144efb9c50?w=400&h=300&fit=crop", desc: "Angus beef patties, double cheddar, caramelized onions, special sauce.", rating: 4.9, ordersCount: 421, available: true },
  { id: 5, name: "🍣 Sushi Fusion Roll", category: "japanese", price: 21.99, img: "https://images.unsplash.com/photo-1617196035154-1e7e6e28b0db?w=400&h=300&fit=crop", desc: "Fresh salmon, avocado, cucumber, spicy mayo, crispy tempura flakes.", rating: 4.8, ordersCount: 189, available: true },
  { id: 6, name: "🍰 Chocolate Lava Cake", category: "dessert", price: 7.49, img: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400&h=300&fit=crop", desc: "Warm chocolate fudge cake with molten center, vanilla gelato.", rating: 4.9, ordersCount: 512, available: true },
  { id: 7, name: "🌮 Street Tacos (3pcs)", category: "mexican", price: 13.99, img: "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=400&h=300&fit=crop", desc: "Choice of carne asada or al pastor, cilantro, onion, salsa verde.", rating: 4.8, ordersCount: 267, available: true },
  { id: 8, name: "🍝 Shrimp Alfredo", category: "pasta", price: 19.99, img: "https://images.unsplash.com/photo-1645112411344-31e8b4b5c1f8?w=400&h=300&fit=crop", desc: "Fettuccine, jumbo shrimp, creamy parmesan alfredo, parsley.", rating: 4.7, ordersCount: 234, available: true },
  { id: 9, name: "🥘 Butter Chicken", category: "indian", price: 17.99, img: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400&h=300&fit=crop", desc: "Tender chicken in creamy tomato sauce, basmati rice, naan.", rating: 4.9, ordersCount: 398, available: true }
];

let orders = [];
let orderIdCounter = 1000;

// Users storage with hashed passwords
let users = [];

// Initialize with some demo users (will be hashed)
const initializeUsers = async () => {
  const saltRounds = 10;
  users = [
    {
      id: 1,
      name: "Alex Johnson",
      email: "alex@example.com",
      password: await bcrypt.hash("password123", saltRounds),
      avatar: "https://randomuser.me/api/portraits/men/32.jpg",
      phone: "+1 234 567 8900",
      address: "123 Main St, New York, NY 10001",
      createdAt: new Date().toISOString()
    },
    {
      id: 2,
      name: "Sarah Williams",
      email: "sarah@example.com",
      password: await bcrypt.hash("password123", saltRounds),
      avatar: "https://randomuser.me/api/portraits/women/44.jpg",
      phone: "+1 234 567 8901",
      address: "456 Oak Ave, Los Angeles, CA 90001",
      createdAt: new Date().toISOString()
    }
  ];
};

const coupons = [
  { code: "FLAVOR20", discount: 20, valid: true, minOrder: 25 },
  { code: "WELCOME10", discount: 10, valid: true, minOrder: 15 },
  { code: "FREEDEL", discount: 5, valid: true, minOrder: 20 }
];

let nextUserId = 3;

function getDishes() {
  return [...dishes];
}

function getDishById(id) {
  return dishes.find(d => d.id === id);
}

function getPopularDishes(limit = 6) {
  return [...dishes].sort((a, b) => b.ordersCount - a.ordersCount).slice(0, limit);
}

function createOrder(orderData) {
  const { items, customerName, customerPhone, customerAddress, paymentMethod, discount = 0, userId } = orderData;
  
  let subtotal = 0;
  const orderItems = items.map(item => {
    const dish = getDishById(item.id);
    const price = dish ? dish.price : item.price;
    const itemTotal = price * item.quantity;
    subtotal += itemTotal;
    return {
      id: item.id,
      name: dish ? dish.name : item.name,
      quantity: item.quantity,
      price: price,
      total: itemTotal
    };
  });
  
  const deliveryFee = subtotal > 25 ? 0 : 3.99;
  const discountAmount = (subtotal * discount) / 100;
  const tax = (subtotal - discountAmount) * 0.08;
  const totalAmount = subtotal - discountAmount + tax + deliveryFee;
  
  const orderId = `ORD-${++orderIdCounter}`;
  const newOrder = {
    id: orderId,
    userId: userId,
    items: orderItems,
    customer: {
      name: customerName,
      phone: customerPhone,
      address: customerAddress
    },
    paymentMethod,
    discount: discount,
    discountAmount: discountAmount.toFixed(2),
    subtotal: subtotal.toFixed(2),
    deliveryFee: deliveryFee.toFixed(2),
    tax: tax.toFixed(2),
    totalAmount: totalAmount.toFixed(2),
    status: 'pending',
    createdAt: new Date().toISOString(),
    estimatedDelivery: new Date(Date.now() + 30 * 60000).toISOString()
  };
  
  orders.unshift(newOrder);
  return newOrder;
}

function getOrdersByUser(userId) {
  return orders.filter(o => o.userId === userId);
}

function getAllOrders() {
  return [...orders];
}

function getOrderById(id) {
  return orders.find(o => o.id === id);
}

function updateOrderStatus(id, status) {
  const order = orders.find(o => o.id === id);
  if (order) {
    order.status = status;
    if (status === 'delivered') {
      order.deliveredAt = new Date().toISOString();
    }
    return order;
  }
  return null;
}

function applyCoupon(code) {
  const coupon = coupons.find(c => c.code === code.toUpperCase());
  if (coupon && coupon.valid) {
    return { valid: true, discount: coupon.discount, message: `Coupon applied! ${coupon.discount}% off` };
  }
  return { valid: false, discount: 0, message: 'Invalid or expired coupon code' };
}

async function registerUser(userData) {
  const { name, email, password, phone, address } = userData;
  
  // Check if user already exists
  const existingUser = users.find(u => u.email === email);
  if (existingUser) {
    return { success: false, message: 'User already exists with this email' };
  }
  
  // Hash password
  const saltRounds = 10;
  const hashedPassword = await bcrypt.hash(password, saltRounds);
  
  const newUser = {
    id: nextUserId++,
    name,
    email,
    password: hashedPassword,
    avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=orange&color=fff`,
    phone: phone || '',
    address: address || '',
    createdAt: new Date().toISOString()
  };
  
  users.push(newUser);
  
  // Return user without password
  const { password: _, ...userWithoutPassword } = newUser;
  return { success: true, user: userWithoutPassword };
}

async function loginUser(email, password) {
  const user = users.find(u => u.email === email);
  if (!user) {
    return { success: false, message: 'Invalid email or password' };
  }
  
  const isValidPassword = await bcrypt.compare(password, user.password);
  if (!isValidPassword) {
    return { success: false, message: 'Invalid email or password' };
  }
  
  // Return user without password
  const { password: _, ...userWithoutPassword } = user;
  return { success: true, user: userWithoutPassword };
}

function getUserById(id) {
  const user = users.find(u => u.id === id);
  if (user) {
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
  return null;
}

function updateUserProfile(userId, updateData) {
  const userIndex = users.findIndex(u => u.id === userId);
  if (userIndex === -1) return null;
  
  users[userIndex] = { ...users[userIndex], ...updateData };
  const { password, ...userWithoutPassword } = users[userIndex];
  return userWithoutPassword;
}

// Initialize users
initializeUsers();

module.exports = {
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
};