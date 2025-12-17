// public/js/script.js
const API_URL = '/api';

let currentUser = null;
let products = [];
let cart = [];

// Load products from API
async function loadProducts() {
  try {
    const response = await fetch(`${API_URL}/products`);
    products = await response.json();
    renderProducts();
  } catch (error) {
    console.error('Error loading products:', error);
    // Fallback to local data if API fails
    products = [
      {_id: '1', name: "Paracetamol 500mg", description: "Pain relief and fever reducer", price: 5.99, stock: 100, category: "Pain Relief", image: "add_your_image_path_here.jpg"},
      {_id: '2', name: "Ibuprofen 400mg", description: "Anti-inflammatory pain relief", price: 7.99, stock: 75, category: "Pain Relief", image: "add_your_image_path_here.jpg"},
      {_id: '3', name: "Cough Syrup", description: "Relieves cough and cold symptoms", price: 12.99, stock: 50, category: "Cold & Flu", image: "add_your_image_path_here.jpg"},
      {_id: '4', name: "Vitamin C 1000mg", description: "Immune system support", price: 15.99, stock: 120, category: "Vitamins", image: "add_your_image_path_here.jpg"},
      {_id: '5', name: "Bandages Pack", description: "Sterile adhesive bandages", price: 8.99, stock: 200, category: "First Aid", image: "add_your_image_path_here.jpg"},
      {_id: '6', name: "Amoxicillin 500mg", description: "Antibiotic for infections", price: 18.99, stock: 60, category: "Antibiotics", image: "add_your_image_path_here.jpg"}
    ];
    renderProducts();
  }
}

// Register user
async function register() {
  const username = document.getElementById('regUsername').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const password = document.getElementById('regPassword').value;

  if (!username || !email || !password) {
    alert('Please fill all fields!');
    return;
  }

  try {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password })
    });

    const data = await response.json();
    
    if (response.ok) {
      alert('Account created successfully! Please login.');
      document.getElementById('regUsername').value = '';
      document.getElementById('regEmail').value = '';
      document.getElementById('regPassword').value = '';
      showLogin();
    } else {
      alert(data.message || 'Registration failed!');
    }
  } catch (error) {
    console.error('Registration error:', error);
    alert('Registration failed! Please try again.');
  }
}

// Login user
async function login() {
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;

  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });

    const data = await response.json();
    
    if (response.ok) {
      currentUser = data.user;
      document.getElementById('loginSection').classList.add('hidden');
      updateUserInfo();
      
      if (currentUser.role === 'admin') {
        document.getElementById('adminPanel').classList.remove('hidden');
        loadAllUsers();
      }
      document.getElementById('shopSection').classList.remove('hidden');
      await loadProducts();
    } else {
      alert(data.message || 'Invalid credentials!');
    }
  } catch (error) {
    console.error('Login error:', error);
    alert('Login failed! Please try again.');
  }
}

// Load all users (admin only)
async function loadAllUsers() {
  try {
    const response = await fetch(`${API_URL}/auth/users`);
    const users = await response.json();
    
    const tbody = document.getElementById('adminUserList');
    tbody.innerHTML = users.map(user => `
      <tr>
        <td>${user.username}</td>
        <td>${user.email}</td>
        <td><span class="role-badge role-${user.role}">${user.role.toUpperCase()}</span></td>
        <td>${new Date(user.createdAt).toLocaleDateString()}</td>
      </tr>
    `).join('');
  } catch (error) {
    console.error('Error loading users:', error);
  }
}

// Add product (admin only)
async function addProduct() {
  const name = document.getElementById('productName').value;
  const description = document.getElementById('productDesc').value;
  const price = parseFloat(document.getElementById('productPrice').value);
  const stock = parseInt(document.getElementById('productStock').value);
  const category = document.getElementById('productCategory').value;

  if (!name || !description || !price || !stock) {
    alert('Please fill all fields!');
    return;
  }

  try {
    const response = await fetch(`${API_URL}/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        description,
        price,
        stock,
        category,
        image: "add_your_image_path_here.jpg"
      })
    });

    if (response.ok) {
      document.getElementById('productName').value = '';
      document.getElementById('productDesc').value = '';
      document.getElementById('productPrice').value = '';
      document.getElementById('productStock').value = '';
      
      await loadProducts();
      renderAdminProducts();
      alert('Product added successfully!');
    } else {
      alert('Failed to add product!');
    }
  } catch (error) {
    console.error('Error adding product:', error);
    alert('Failed to add product!');
  }
}

// Delete product (admin only)
async function deleteProduct(id) {
  if (!confirm('Are you sure you want to delete this product?')) return;

  try {
    const response = await fetch(`${API_URL}/products/${id}`, {
      method: 'DELETE'
    });

    if (response.ok) {
      await loadProducts();
      renderAdminProducts();
      cart = cart.filter(c => c._id !== id);
      updateUserInfo();
    } else {
      alert('Failed to delete product!');
    }
  } catch (error) {
    console.error('Error deleting product:', error);
    alert('Failed to delete product!');
  }
}

// Process payment and create order
async function processPayment() {
  const cardName = document.getElementById('cardName').value.trim();
  const cardNumber = document.getElementById('cardNumber').value.trim();
  const cardExpiry = document.getElementById('cardExpiry').value.trim();
  const cardCVV = document.getElementById('cardCVV').value.trim();

  if (!cardName || !cardNumber || !cardExpiry || !cardCVV) {
    alert('Please fill all payment fields!');
    return;
  }

  if (cardNumber.replace(/\s/g, '').length < 13) {
    alert('Invalid card number!');
    return;
  }

  const btn = event.target;
  btn.disabled = true;
  btn.textContent = 'Processing...';

  try {
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    const orderData = {
      userId: currentUser.id,
      items: cart.map(item => ({
        productId: item._id,
        name: item.name,
        price: item.price,
        quantity: item.quantity
      })),
      totalAmount: total,
      paymentDetails: {
        cardName: cardName,
        cardLastFour: cardNumber.slice(-4)
      }
    };

    const response = await fetch(`${API_URL}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderData)
    });

    if (response.ok) {
      alert(`Payment Successful! ✅\n\nAmount Charged: $${total.toFixed(2)}\nCard: **** **** **** ${cardNumber.slice(-4)}\n\nYour order will be delivered soon!\nThank you for shopping with PharmaCare!`);
      
      // Clear form and cart
      document.getElementById('cardName').value = '';
      document.getElementById('cardNumber').value = '';
      document.getElementById('cardExpiry').value = '';
      document.getElementById('cardCVV').value = '';
      
      cart = [];
      updateUserInfo();
      await loadProducts();
      
      if (currentUser.role === 'admin') {
        renderAdminProducts();
      }
      
      backToShop();
    } else {
      alert('Payment failed! Please try again.');
    }
  } catch (error) {
    console.error('Payment error:', error);
    alert('Payment failed! Please try again.');
  } finally {
    btn.disabled = false;
    btn.textContent = '💳 Pay Now';
  }
}

// Render products
function renderProducts() {
  const grid = document.getElementById('productsGrid');
  const searchTerm = document.getElementById('searchInput').value.toLowerCase();
  const category = document.getElementById('categoryFilter').value;

  const filtered = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm) || 
                         p.description.toLowerCase().includes(searchTerm);
    const matchesCategory = !category || p.category === category;
    return matchesSearch && matchesCategory;
  });

  grid.innerHTML = filtered.map(product => `
    <div class="product-card">
      <div class="product-image">
        ${product.image ? `<img src="${product.image}" alt="${product.name}">` : '<div class="product-image-placeholder">💊</div>'}
      </div>
      <div class="product-name">${product.name}</div>
      <div class="product-description">${product.description}</div>
      <div class="product-price">$${product.price.toFixed(2)}</div>
      <div class="product-stock">Stock: ${product.stock}</div>
      <button class="btn btn-primary" onclick="addToCart('${product._id}')" 
              ${product.stock === 0 ? 'disabled' : ''} style="width: 100%;">
        ${product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
      </button>
    </div>
  `).join('');
}

function renderAdminProducts() {
  const tbody = document.getElementById('adminProductList');
  tbody.innerHTML = products.map(p => `
    <tr>
      <td>${p.name}</td>
      <td>$${p.price.toFixed(2)}</td>
      <td>${p.stock}</td>
      <td>${p.category}</td>
      <td>
        <button class="btn btn-danger" onclick="deleteProduct('${p._id}')" style="padding: 5px 10px;">
          Delete
        </button>
      </td>
    </tr>
  `).join('');
}

// Cart functions
function addToCart(productId) {
  const product = products.find(p => p._id === productId);
  const cartItem = cart.find(c => c._id === productId);

  if (cartItem) {
    if (cartItem.quantity < product.stock) {
      cartItem.quantity++;
    } else {
      alert('Maximum stock reached!');
    }
  } else {
    cart.push({...product, quantity: 1});
  }

  updateUserInfo();
  if (!document.getElementById('cartSection').classList.contains('hidden')) {
    renderCart();
  }
}

function updateQuantity(productId, change) {
  const cartItem = cart.find(c => c._id === productId);
  const product = products.find(p => p._id === productId);

  if (cartItem) {
    const newQuantity = cartItem.quantity + change;
    if (newQuantity <= 0) {
      removeFromCart(productId);
    } else if (newQuantity <= product.stock) {
      cartItem.quantity = newQuantity;
      renderCart();
    } else {
      alert('Maximum stock reached!');
    }
  }
}

function removeFromCart(productId) {
  cart = cart.filter(c => c._id !== productId);
  updateUserInfo();
  renderCart();
}

function renderCart() {
  const cartItems = document.getElementById('cartItems');
  const cartTotal = document.getElementById('cartTotal');
  const totalAmount = document.getElementById('totalAmount');

  if (cart.length === 0) {
    cartItems.innerHTML = '<div class="empty-cart"><h3>Your cart is empty</h3><p>Add some medicines to get started!</p></div>';
    cartTotal.classList.add('hidden');
    return;
  }

  let total = 0;
  cartItems.innerHTML = cart.map(item => {
    const itemTotal = item.price * item.quantity;
    total += itemTotal;
    return `
      <div class="cart-item">
        <div class="cart-item-info">
          <div class="product-name">${item.name}</div>
          <div class="product-price">$${item.price.toFixed(2)} each</div>
        </div>
        <div class="cart-item-controls">
          <div class="quantity-control">
            <button class="quantity-btn" onclick="updateQuantity('${item._id}', -1)">-</button>
            <span>${item.quantity}</span>
            <button class="quantity-btn" onclick="updateQuantity('${item._id}', 1)">+</button>
          </div>
          <div style="min-width: 80px; text-align: right; font-weight: bold;">
            $${itemTotal.toFixed(2)}
          </div>
          <button class="btn btn-danger" onclick="removeFromCart('${item._id}')">Remove</button>
        </div>
      </div>
    `;
  }).join('');

  totalAmount.textContent = total.toFixed(2);
  cartTotal.classList.remove('hidden');
}

function updateUserInfo() {
  const userInfo = document.getElementById('userInfo');
  if (currentUser) {
    userInfo.innerHTML = `
      <div class="role-badges">
        <span class="role-badge role-${currentUser.role}">${currentUser.role.toUpperCase()}</span>
      </div>
      <span>Welcome, ${currentUser.username}!</span>
      <button class="btn btn-secondary" onclick="showCart()">
        🛒 Cart <span class="cart-badge">${cart.length}</span>
      </button>
      <button class="btn btn-danger" onclick="logout()">Logout</button>
    `;
  } else {
    userInfo.innerHTML = '<button class="btn btn-primary" onclick="showLogin()">Login</button>';
  }
}

// Navigation functions
function showLogin() {
  document.getElementById('loginSection').classList.remove('hidden');
  document.getElementById('registerSection').classList.add('hidden');
  document.getElementById('adminPanel').classList.add('hidden');
  document.getElementById('shopSection').classList.add('hidden');
  document.getElementById('cartSection').classList.add('hidden');
  document.getElementById('paymentSection').classList.add('hidden');
}

function showRegister() {
  document.getElementById('registerSection').classList.remove('hidden');
  document.getElementById('loginSection').classList.add('hidden');
}

function logout() {
  currentUser = null;
  cart = [];
  document.getElementById('username').value = '';
  document.getElementById('password').value = '';
  showLogin();
  updateUserInfo();
}

function showCart() {
  document.getElementById('cartSection').classList.remove('hidden');
  document.getElementById('shopSection').classList.add('hidden');
  document.getElementById('adminPanel').classList.add('hidden');
  document.getElementById('paymentSection').classList.add('hidden');
  renderCart();
}

function backToShop() {
  document.getElementById('shopSection').classList.remove('hidden');
  if (currentUser && currentUser.role === 'admin') {
    document.getElementById('adminPanel').classList.remove('hidden');
  }
  document.getElementById('cartSection').classList.add('hidden');
  document.getElementById('paymentSection').classList.add('hidden');
}

function backToCart() {
  document.getElementById('cartSection').classList.remove('hidden');
  document.getElementById('paymentSection').classList.add('hidden');
  renderCart();
}

function proceedToPayment() {
  if (cart.length === 0) return;
  
  document.getElementById('paymentSection').classList.remove('hidden');
  document.getElementById('cartSection').classList.add('hidden');
  
  const orderSummary = document.getElementById('orderSummary');
  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  orderSummary.innerHTML = cart.map(item => `
    <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
      <span>${item.name} x${item.quantity}</span>
      <span>$${(item.price * item.quantity).toFixed(2)}</span>
    </div>
  `).join('');
  
  document.getElementById('paymentTotal').textContent = total.toFixed(2);
}

function filterProducts() {
  renderProducts();
}

function showAdminProducts() {
  document.getElementById('adminProductSection').classList.remove('hidden');
  document.getElementById('adminUserSection').classList.add('hidden');
}

function showAdminUsers() {
  document.getElementById('adminUserSection').classList.remove('hidden');
  document.getElementById('adminProductSection').classList.add('hidden');
  loadAllUsers();
}

// Format card inputs
document.addEventListener('DOMContentLoaded', function() {
  showLogin();
  
  const cardNumberInput = document.getElementById('cardNumber');
  if (cardNumberInput) {
    cardNumberInput.addEventListener('input', function(e) {
      let value = e.target.value.replace(/\s/g, '');
      let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
      e.target.value = formattedValue;
    });
  }

  const expiryInput = document.getElementById('cardExpiry');
  if (expiryInput) {
    expiryInput.addEventListener('input', function(e) {
      let value = e.target.value.replace(/\D/g, '');
      if (value.length >= 2) {
        value = value.slice(0, 2) + '/' + value.slice(2, 4);
      }
      e.target.value = value;
    });
  }

  const cvvInput = document.getElementById('cardCVV');
  if (cvvInput) {
    cvvInput.addEventListener('input', function(e) {
      e.target.value = e.target.value.replace(/\D/g, '');
    });
  }
});