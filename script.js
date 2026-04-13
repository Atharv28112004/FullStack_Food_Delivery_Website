// API Configuration
const API_BASE = 'http://localhost:3000/api';

// Global state
let currentUser = null;
let cart = [];
let currentDishes = [];

// DOM Elements
const mainContent = document.getElementById('mainContent');
const cartSidebar = document.getElementById('cartSidebar');
const cartItemsDiv = document.getElementById('cartItems');
const cartTotalSpan = document.getElementById('cartTotal');
const cartCountSpan = document.getElementById('cartCount');
const userNameSpan = document.getElementById('userName');

// ==================== API Calls ====================
async function fetchDishes(category = 'all', sort = 'popular') {
  try {
    const response = await fetch(`${API_BASE}/dishes?category=${category}&sort=${sort}`);
    const data = await response.json();
    if (data.success) {
      currentDishes = data.dishes;
      return data.dishes;
    }
    return [];
  } catch (error) {
    console.error('Error fetching dishes:', error);
    return [];
  }
}

async function placeOrder(orderData) {
  try {
    const response = await fetch(`${API_BASE}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderData)
    });
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error placing order:', error);
    return { success: false, message: 'Network error' };
  }
}

async function validateCoupon(code) {
  try {
    const response = await fetch(`${API_BASE}/validate-coupon`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code })
    });
    return await response.json();
  } catch (error) {
    return { valid: false, message: 'Error validating coupon' };
  }
}

// ==================== Cart Functions ====================
function addToCart(dish) {
  const existing = cart.find(item => item.id === dish.id);
  if (existing) {
    existing.quantity++;
  } else {
    cart.push({ ...dish, quantity: 1 });
  }
  updateCartUI();
  showToast(`${dish.name} added to cart!`, 'success');
}

function removeFromCart(dishId) {
  cart = cart.filter(item => item.id !== dishId);
  updateCartUI();
  showToast('Item removed', 'info');
}

function updateQuantity(dishId, delta) {
  const item = cart.find(i => i.id === dishId);
  if (item) {
    item.quantity += delta;
    if (item.quantity <= 0) {
      removeFromCart(dishId);
    } else {
      updateCartUI();
    }
  }
}

function updateCartUI() {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  cartCountSpan.textContent = totalItems;
  
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  cartTotalSpan.textContent = `$${subtotal.toFixed(2)}`;
  
  if (cartItemsDiv) {
    if (cart.length === 0) {
      cartItemsDiv.innerHTML = '<div class="text-center text-gray-400 py-8"><i class="fas fa-shopping-cart text-5xl mb-3"></i><p>Your cart is empty</p></div>';
    } else {
      cartItemsDiv.innerHTML = cart.map(item => `
        <div class="flex gap-3 items-center border-b pb-3">
          <img src="${item.img}" class="w-16 h-16 rounded-xl object-cover">
          <div class="flex-1">
            <h4 class="font-bold">${item.name}</h4>
            <p class="text-orange-500 font-semibold">$${item.price}</p>
          </div>
          <div class="flex items-center gap-2">
            <button onclick="updateQuantity(${item.id}, -1)" class="bg-gray-100 w-7 h-7 rounded-full">-</button>
            <span class="w-6 text-center">${item.quantity}</span>
            <button onclick="updateQuantity(${item.id}, 1)" class="bg-orange-100 w-7 h-7 rounded-full">+</button>
            <button onclick="removeFromCart(${item.id})" class="text-red-500 ml-2"><i class="fas fa-trash"></i></button>
          </div>
        </div>
      `).join('');
    }
  }
}

// ==================== UI Rendering ====================
async function renderHome() {
  const popular = await fetchDishes('all', 'popular');
  mainContent.innerHTML = `
    <div class="bg-gradient-to-br from-orange-50 to-amber-50">
      <div class="max-w-7xl mx-auto px-5 py-16 text-center">
        <h1 class="text-5xl md:text-7xl font-black mb-4 bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">Craving Something<br>Delicious?</h1>
        <p class="text-gray-600 text-lg mb-8">Fresh, hot meals delivered to your door in 30 minutes or less</p>
        <button onclick="showMenu()" class="bg-gradient-to-r from-orange-500 to-red-500 text-white px-8 py-3 rounded-full font-bold shadow-lg hover:shadow-xl transition">Order Now →</button>
      </div>
    </div>
    <div class="max-w-7xl mx-auto px-5 py-12">
      <h2 class="text-3xl font-bold mb-8 text-center">🔥 Most Popular Dishes</h2>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
        ${popular.slice(0, 3).map(dish => renderDishCard(dish)).join('')}
      </div>
    </div>
  `;
}

function renderDishCard(dish) {
  return `
    <div class="dish-card bg-white rounded-2xl overflow-hidden shadow-lg border border-orange-100 card-hover">
      <img src="${dish.img}" class="w-full h-48 object-cover">
      <div class="p-5">
        <div class="flex justify-between items-start">
          <h3 class="text-xl font-bold">${dish.name}</h3>
          <span class="bg-orange-100 text-orange-700 font-bold px-2 py-1 rounded-full">$${dish.price}</span>
        </div>
        <p class="text-gray-500 text-sm mt-2">${dish.desc.substring(0, 80)}...</p>
        <div class="flex items-center gap-1 mt-3 text-yellow-400">
          ${'★'.repeat(Math.floor(dish.rating))}${dish.rating % 1 ? '½' : ''}
          <span class="text-gray-400 text-sm">(${dish.ordersCount}+ orders)</span>
        </div>
        <button onclick='addToCart(${JSON.stringify(dish).replace(/'/g, "&apos;")})' class="w-full mt-4 bg-gradient-to-r from-orange-500 to-red-500 text-white font-semibold py-2 rounded-full hover:shadow-lg transition">Add to Cart</button>
      </div>
    </div>
  `;
}

async function showMenu() {
  const dishes = await fetchDishes('all', 'popular');
  mainContent.innerHTML = `
    <div class="max-w-7xl mx-auto px-5 py-10">
      <h1 class="text-4xl font-bold text-center mb-2">Our Signature Menu</h1>
      <p class="text-center text-gray-500 mb-8">Handcrafted with love, delivered with speed</p>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        ${dishes.map(dish => renderDishCard(dish)).join('')}
      </div>
    </div>
  `;
}

async function showOrders() {
  if (!currentUser) {
    showLoginModal();
    return;
  }
  
  const response = await fetch(`${API_BASE}/orders`);
  const data = await response.json();
  const userOrders = data.orders.filter(o => o.customer.name === currentUser.name);
  
  if (userOrders.length === 0) {
    mainContent.innerHTML = `
      <div class="max-w-7xl mx-auto px-5 py-20 text-center">
        <i class="fas fa-receipt text-6xl text-gray-300 mb-4"></i>
        <h2 class="text-2xl font-bold">No orders yet</h2>
        <p class="text-gray-500 mt-2">Start ordering delicious food!</p>
        <button onclick="showMenu()" class="mt-6 bg-orange-500 text-white px-6 py-2 rounded-full">Browse Menu</button>
      </div>
    `;
    return;
  }
  
  mainContent.innerHTML = `
    <div class="max-w-4xl mx-auto px-5 py-10">
      <h1 class="text-3xl font-bold mb-8">📦 My Orders</h1>
      <div class="space-y-4">
        ${userOrders.map(order => `
          <div class="bg-white rounded-2xl shadow-md p-5 border-l-4 ${getStatusColor(order.status)}">
            <div class="flex justify-between items-start">
              <div>
                <p class="font-mono text-sm text-gray-500">${order.id}</p>
                <p class="font-bold">${new Date(order.createdAt).toLocaleDateString()}</p>
                <p class="text-sm mt-1">${order.items.length} items • $${order.totalAmount}</p>
              </div>
              <span class="px-3 py-1 rounded-full text-sm font-semibold ${getStatusBadge(order.status)}">${order.status}</span>
            </div>
            <div class="mt-3 text-sm text-gray-600">
              ${order.items.map(item => `${item.quantity}x ${item.name}`).join(', ')}
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function getStatusColor(status) {
  const colors = { pending: 'border-yellow-500', preparing: 'border-blue-500', delivering: 'border-purple-500', delivered: 'border-green-500' };
  return colors[status] || 'border-gray-300';
}

function getStatusBadge(status) {
  const badges = { pending: 'bg-yellow-100 text-yellow-700', preparing: 'bg-blue-100 text-blue-700', delivering: 'bg-purple-100 text-purple-700', delivered: 'bg-green-100 text-green-700' };
  return badges[status] || 'bg-gray-100';
}

function showHome() { renderHome(); }
function showLoginModal() { document.getElementById('loginModal').classList.remove('hidden'); document.getElementById('loginModal').classList.add('flex'); }

async function login() {
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  
  const response = await fetch(`${API_BASE}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  
  const data = await response.json();
  if (data.success) {
    currentUser = data.user;
    userNameSpan.innerHTML = `<i class="fas fa-user-check text-green-500"></i> ${currentUser.name.split(' ')[0]}`;
    document.getElementById('loginModal').classList.add('hidden');
    showToast(`Welcome back, ${currentUser.name}!`, 'success');
    renderHome();
  } else {
    showToast('Login failed! Use demo credentials', 'error');
  }
}

// Checkout
document.getElementById('checkoutBtn')?.addEventListener('click', async () => {
  if (cart.length === 0) {
    showToast('Cart is empty!', 'error');
    return;
  }
  
  if (!currentUser) {
    showLoginModal();
    return;
  }
  
  const orderData = {
    items: cart.map(item => ({ id: item.id, quantity: item.quantity, price: item.price })),
    customerName: currentUser.name,
    customerPhone: '555-1234',
    customerAddress: '123 Foodie Lane, NYC',
    paymentMethod: 'credit_card'
  };
  
  const result = await placeOrder(orderData);
  if (result.success) {
    showToast('Order placed successfully! 🎉', 'success');
    cart = [];
    updateCartUI();
    cartSidebar.classList.add('translate-x-full');
    showOrders();
  } else {
    showToast(result.message, 'error');
  }
});

function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `fixed bottom-5 left-1/2 transform -translate-x-1/2 px-6 py-3 rounded-full text-white font-medium z-50 flex items-center gap-2 ${type === 'success' ? 'bg-green-600' : 'bg-red-600'} toast-show`;
  toast.innerHTML = `<i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i> ${message}`;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

// Event Listeners
document.getElementById('cartBtn')?.addEventListener('click', () => {
  cartSidebar.classList.toggle('translate-x-full');
});
document.getElementById('closeCartBtn')?.addEventListener('click', () => {
  cartSidebar.classList.add('translate-x-full');
});

// Initialize
renderHome();
updateCartUI();