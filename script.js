// Main JavaScript file for the e-commerce system

// DOM Elements
const navLinks = document.querySelectorAll('.nav-link, .dropdown-item');
const tabContents = document.querySelectorAll('.tab-content');
const cartNavCount = document.getElementById('cartNavCount');
const notificationIcon = document.getElementById('notificationIcon');
const notificationCount = document.getElementById('notificationCount');
const notificationsPanel = document.getElementById('notificationsPanel');
const closeNotifications = document.getElementById('closeNotifications');
const loginLogoutBtn = document.getElementById('loginLogoutBtn');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const searchResults = document.getElementById('searchResults');
const profileName = document.getElementById('profileName');
const profileEmail = document.getElementById('profileEmail');
const profileCartCount = document.getElementById('profileCartCount');
const profileOrderCount = document.getElementById('profileOrderCount');
const profileMemberSince = document.getElementById('profileMemberSince');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const showRegister = document.getElementById('showRegister');
const showLogin = document.getElementById('showLogin');
const loginSubmitBtn = document.getElementById('loginSubmitBtn');
const registerSubmitBtn = document.getElementById('registerSubmitBtn');
const emailNotifications = document.getElementById('emailNotifications');
const orderNotifications = document.getElementById('orderNotifications');
const darkModeToggle = document.getElementById('darkModeToggle');
const currencySelect = document.getElementById('currencySelect');
const checkoutBtn = document.getElementById('checkoutBtn');
const notificationsList = document.getElementById('notificationsList');

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    // Set active tab based on URL hash or default to products
    const hash = window.location.hash.substring(1);
    const defaultTab = hash || 'products';
    switchTab(defaultTab);
    
    // Update navigation to show active tab
    updateActiveNav(defaultTab);
    
    // Render products
    renderProducts();
    
    // Update cart display
    updateCartDisplay();
    
    // Update user interface based on login status
    updateUserInterface();
    
    // Load notifications
    loadNotifications();
    
    // Setup event listeners
    setupEventListeners();
    
    // Load orders if user is logged in
    loadOrders();
    
    // Load settings
    loadSettings();
});

// Setup all event listeners
function setupEventListeners() {
    // Navigation tab switching
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const tab = this.getAttribute('data-tab');
            switchTab(tab);
            updateActiveNav(tab);
            
            // Update URL hash
            window.location.hash = tab;
        });
    });
    
    // Notification icon click
    notificationIcon.addEventListener('click', function() {
        notificationsPanel.classList.add('active');
        markAllNotificationsAsRead();
        updateNotificationCount();
    });
    
    // Close notifications panel
    closeNotifications.addEventListener('click', function() {
        notificationsPanel.classList.remove('active');
    });
    
    // Search functionality
    searchBtn.addEventListener('click', performSearch);
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            performSearch();
        }
    });
    
    // Login/Register form switching
    showRegister.addEventListener('click', function(e) {
        e.preventDefault();
        loginForm.style.display = 'none';
        registerForm.style.display = 'block';
    });
    
    showLogin.addEventListener('click', function(e) {
        e.preventDefault();
        registerForm.style.display = 'none';
        loginForm.style.display = 'block';
    });
    
    // Login form submission
    loginSubmitBtn.addEventListener('click', handleLogin);
    
    // Register form submission
    registerSubmitBtn.addEventListener('click', handleRegister);
    
    // Settings change listeners
    emailNotifications.addEventListener('change', saveSettings);
    orderNotifications.addEventListener('change', saveSettings);
    darkModeToggle.addEventListener('change', toggleDarkMode);
    currencySelect.addEventListener('change', saveSettings);
    
    // Checkout button
    checkoutBtn.addEventListener('click', checkoutCart);
}

// Switch between tabs
function switchTab(tabName) {
    // Hide all tab contents
    tabContents.forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Show selected tab content
    const selectedTab = document.getElementById(`${tabName}Tab`);
    if (selectedTab) {
        selectedTab.classList.add('active');
    }
    
    // If switching to cart tab, update cart display
    if (tabName === 'cart') {
        updateCartDisplay();
    }
    
    // If switching to orders tab, load orders
    if (tabName === 'orders') {
        loadOrders();
    }
    
    // If switching to profile tab, update profile info
    if (tabName === 'profile') {
        updateProfileInfo();
    }
}

// Update active navigation link
function updateActiveNav(tabName) {
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('data-tab') === tabName) {
            link.classList.add('active');
        }
    });
}

// Render products on the products tab
function renderProducts() {
    const productList = document.getElementById('productList');
    productList.innerHTML = '';
    
    products.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        
        productCard.innerHTML = `
            <img src="${product.image}" alt="${product.name}" class="product-image">
            <h3 class="product-title">${product.name}</h3>
            <p class="product-description">${product.description}</p>
            <p class="product-price">₱${product.price.toFixed(2)}</p>
            <button class="add-to-cart" data-id="${product.id}">
                <i class="fas fa-cart-plus"></i> Add to Cart
            </button>
        `;
        
        productList.appendChild(productCard);
    });
    
    // Add event listeners to all Add to Cart buttons
    document.querySelectorAll('.add-to-cart').forEach(button => {
        button.addEventListener('click', function() {
            const productId = parseInt(this.getAttribute('data-id'));
            addToCart(productId);
        });
    });
}

// Add product to cart
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const cart = getCart();
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: 1
        });
    }
    
    saveCart(cart);
    updateCartDisplay();
    
    // Add notification
    addNotification({
        title: "Product Added",
        message: `${product.name} has been added to your cart.`,
        userId: currentUser ? currentUser.id : null
    });
    
    // Show success message
    showNotification(`${product.name} added to cart!`, 'success');
}

// Update cart display
function updateCartDisplay() {
    const cartItems = document.getElementById('cartItems');
    const cartSummary = document.getElementById('cartSummary');
    const cart = getCart();
    
    // Update cart count in navigation
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartNavCount.textContent = totalItems;
    
    // Update profile cart count if on profile tab
    updateProfileInfo();
    
    // If cart is empty, show empty message
    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-cart"></i>
                <p>Your cart is empty</p>
                <p>Add some products to get started!</p>
            </div>
        `;
        cartSummary.style.display = 'none';
        return;
    }
    
    // Display cart items
    cartItems.innerHTML = '';
    let subtotal = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;
        
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <div class="item-info">
                <h4>${item.name}</h4>
                <p class="price">₱${item.price.toFixed(2)} each</p>
            </div>
            <div class="item-controls">
                <button class="quantity-btn" data-id="${item.id}" data-change="-1">-</button>
                <span class="quantity">${item.quantity}</span>
                <button class="quantity-btn" data-id="${item.id}" data-change="1">+</button>
                <button class="remove-btn" data-id="${item.id}">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        
        cartItems.appendChild(cartItem);
    });
    
    // Add event listeners to quantity and remove buttons
    document.querySelectorAll('.quantity-btn').forEach(button => {
        button.addEventListener('click', function() {
            const productId = parseInt(this.getAttribute('data-id'));
            const change = parseInt(this.getAttribute('data-change'));
            updateQuantity(productId, change);
        });
    });
    
    document.querySelectorAll('.remove-btn').forEach(button => {
        button.addEventListener('click', function() {
            const productId = parseInt(this.getAttribute('data-id'));
            removeFromCart(productId);
        });
    });
    
    // Update cart summary
    const shipping = 50.00;
    const total = subtotal + shipping;
    
    document.getElementById('subtotal').textContent = `₱${subtotal.toFixed(2)}`;
    document.getElementById('shipping').textContent = `₱${shipping.toFixed(2)}`;
    document.getElementById('total').textContent = `₱${total.toFixed(2)}`;
    
    cartSummary.style.display = 'block';
}

// Update quantity of item in cart
function updateQuantity(productId, change) {
    const cart = getCart();
    const item = cart.find(item => item.id === productId);
    
    if (item) {
        item.quantity += change;
        
        if (item.quantity < 1) {
            removeFromCart(productId);
        } else {
            saveCart(cart);
            updateCartDisplay();
        }
    }
}

// Remove item from cart
function removeFromCart(productId) {
    let cart = getCart();
    cart = cart.filter(item => item.id !== productId);
    saveCart(cart);
    updateCartDisplay();
    showNotification('Item removed from cart', 'info');
}

// Checkout process
function checkoutCart() {
    const cart = getCart();
    
    if (cart.length === 0) {
        showNotification('Your cart is empty! Please add some items first.', 'error');
        return;
    }
    
    const shipping = 50.00;
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const total = subtotal + shipping;
    
    // Create order object
    const order = {
        id: Date.now(),
        date: new Date().toISOString().split('T')[0],
        items: [...cart],
        subtotal: subtotal,
        shipping: shipping,
        total: total,
        status: 'Pending'
    };
    
    // Add order to user's orders
    addOrder(order);
    
    // Clear cart
    saveCart([]);
    updateCartDisplay();
    
    // Show success message
    showNotification(`Order #${order.id} placed successfully! Total: ₱${total.toFixed(2)}`, 'success');
    
    // Switch to orders tab
    switchTab('orders');
    updateActiveNav('orders');
    
    // Update URL
    window.location.hash = 'orders';
}

// Load and display orders
function loadOrders() {
    const ordersContainer = document.getElementById('ordersContainer');
    const orders = getOrders();
    
    if (orders.length === 0) {
        ordersContainer.innerHTML = `
            <div class="empty-orders">
                <i class="fas fa-clipboard-list"></i>
                <p>No orders yet</p>
                <p>Complete your first purchase to see orders here</p>
            </div>
        `;
        return;
    }
    
    ordersContainer.innerHTML = '';
    
    orders.forEach(order => {
        const orderCard = document.createElement('div');
        orderCard.className = 'order-card';
        
        // Format date
        const orderDate = new Date(order.date);
        const formattedDate = orderDate.toLocaleDateString('en-PH', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        
        // Create items list HTML
        const itemsList = order.items.map(item => `
            <div class="order-item">
                <span>${item.name} x${item.quantity}</span>
                <span>₱${(item.price * item.quantity).toFixed(2)}</span>
            </div>
        `).join('');
        
        orderCard.innerHTML = `
            <div class="order-header">
                <div>
                    <span class="order-id">Order #${order.id}</span>
                    <div class="order-date">${formattedDate}</div>
                </div>
                <div class="order-status status-${order.status.toLowerCase()}">${order.status}</div>
            </div>
            <div class="order-items">
                ${itemsList}
            </div>
            <div class="order-total">
                Total: ₱${order.total.toFixed(2)}
            </div>
        `;
        
        ordersContainer.appendChild(orderCard);
    });
}

// Search products
function performSearch() {
    const searchTerm = searchInput.value.trim().toLowerCase();
    
    if (!searchTerm) {
        searchResults.innerHTML = '<p>Please enter a search term</p>';
        return;
    }
    
    // Filter products based on search term
    const filteredProducts = products.filter(product => 
        product.name.toLowerCase().includes(searchTerm) || 
        product.description.toLowerCase().includes(searchTerm) ||
        product.category.toLowerCase().includes(searchTerm)
    );
    
    // Display search results
    if (filteredProducts.length === 0) {
        searchResults.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-search"></i>
                <p>No products found for "${searchTerm}"</p>
                <p>Try a different search term</p>
            </div>
        `;
        return;
    }
    
    searchResults.innerHTML = `
        <p>Found ${filteredProducts.length} product(s) for "${searchTerm}"</p>
        <div class="product-list">
            ${filteredProducts.map(product => `
                <div class="product-card">
                    <img src="${product.image}" alt="${product.name}" class="product-image">
                    <h3 class="product-title">${product.name}</h3>
                    <p class="product-description">${product.description}</p>
                    <p class="product-price">₱${product.price.toFixed(2)}</p>
                    <button class="add-to-cart" data-id="${product.id}">
                        <i class="fas fa-cart-plus"></i> Add to Cart
                    </button>
                </div>
            `).join('')}
        </div>
    `;
    
    // Add event listeners to Add to Cart buttons in search results
    searchResults.querySelectorAll('.add-to-cart').forEach(button => {
        button.addEventListener('click', function() {
            const productId = parseInt(this.getAttribute('data-id'));
            addToCart(productId);
        });
    });
}

// Update user interface based on login status
function updateUserInterface() {
    if (currentUser) {
        // User is logged in
        document.getElementById('userInfo').innerHTML = `
            <span>${currentUser.name}</span>
            <small>${currentUser.email}</small>
        `;
        
        loginLogoutBtn.innerHTML = '<i class="fas fa-sign-out-alt"></i> Logout';
        loginLogoutBtn.onclick = handleLogout;
        
    } else {
        // User is not logged in (guest)
        document.getElementById('userInfo').innerHTML = `
            <span>Guest User</span>
            <small>Not logged in</small>
        `;
        
        loginLogoutBtn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Login';
        loginLogoutBtn.onclick = function() {
            switchTab('login');
            updateActiveNav('login');
            window.location.hash = 'login';
        };
    }
    
    // Update notification count
    updateNotificationCount();
}

// Handle login
function handleLogin() {
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    if (!email || !password) {
        showNotification('Please enter both email and password', 'error');
        return;
    }
    
    // Find user in sample users
    const user = sampleUsers.find(u => u.email === email && u.password === password);
    
    if (user) {
        // Merge guest cart with user cart if exists
        const guestCart = getCart();
        if (guestCart.length > 0) {
            if (!user.cart) user.cart = [];
            
            guestCart.forEach(guestItem => {
                const existingItem = user.cart.find(item => item.id === guestItem.id);
                if (existingItem) {
                    existingItem.quantity += guestItem.quantity;
                } else {
                    user.cart.push(guestItem);
                }
            });
        }
        
        // Save user as current user
        saveCurrentUser(user);
        
        // Update UI
        updateUserInterface();
        
        // Update cart display
        updateCartDisplay();
        
        // Show success message
        showNotification(`Welcome back, ${user.name}!`, 'success');
        
        // Switch to products tab
        switchTab('products');
        updateActiveNav('products');
        window.location.hash = 'products';
        
        // Clear login form
        document.getElementById('loginEmail').value = '';
        document.getElementById('loginPassword').value = '';
        
        // Add welcome notification
        addNotification({
            title: "Welcome Back",
            message: `Good to see you again, ${user.name}!`,
            userId: user.id
        });
        
        // Load notifications
        loadNotifications();
        
        // Load settings
        loadSettings();
    } else {
        showNotification('Invalid email or password', 'error');
    }
}

// Handle registration
function handleRegister() {
    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('registerConfirmPassword').value;
    
    // Validate inputs
    if (!name || !email || !password || !confirmPassword) {
        showNotification('Please fill in all fields', 'error');
        return;
    }
    
    if (password !== confirmPassword) {
        showNotification('Passwords do not match', 'error');
        return;
    }
    
    if (password.length < 6) {
        showNotification('Password must be at least 6 characters', 'error');
        return;
    }
    
    // Check if user already exists
    const existingUser = sampleUsers.find(u => u.email === email);
    if (existingUser) {
        showNotification('User with this email already exists', 'error');
        return;
    }
    
    // Create new user
    const newUser = {
        id: Date.now(),
        name: name,
        email: email,
        password: password,
        memberSince: new Date().toISOString().split('T')[0],
        cart: getCart(), // Carry over guest cart
        orders: [],
        settings: {
            emailNotifications: true,
            orderNotifications: true,
            darkMode: false,
            currency: "PHP"
        }
    };
    
    // Add to sample users
    sampleUsers.push(newUser);
    
    // Save as current user
    saveCurrentUser(newUser);
    
    // Update UI
    updateUserInterface();
    
    // Show success message
    showNotification(`Account created successfully! Welcome, ${name}!`, 'success');
    
    // Switch to products tab
    switchTab('products');
    updateActiveNav('products');
    window.location.hash = 'products';
    
    // Clear registration form
    document.getElementById('registerName').value = '';
    document.getElementById('registerEmail').value = '';
    document.getElementById('registerPassword').value = '';
    document.getElementById('registerConfirmPassword').value = '';
    
    // Switch back to login form view
    registerForm.style.display = 'none';
    loginForm.style.display = 'block';
    
    // Add welcome notification
    addNotification({
        title: "Welcome to PinoyShop",
        message: `Thank you for registering, ${name}! Enjoy your shopping.`,
        userId: newUser.id
    });
    
    // Load notifications
    loadNotifications();
    
    // Load settings
    loadSettings();
}

// Handle logout
function handleLogout() {
    // Save current cart to guest cart before logging out
    if (currentUser && currentUser.cart) {
        saveCart(currentUser.cart);
    }
    
    // Logout user
    logoutUser();
    
    // Update UI
    updateUserInterface();
    
    // Update cart display
    updateCartDisplay();
    
    // Show message
    showNotification('You have been logged out', 'info');
    
    // Switch to products tab
    switchTab('products');
    updateActiveNav('products');
    window.location.hash = 'products';
}

// Update profile information
function updateProfileInfo() {
    const cart = getCart();
    const orders = getOrders();
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    if (currentUser) {
        profileName.textContent = currentUser.name;
        profileEmail.textContent = currentUser.email;
        profileCartCount.textContent = `${totalItems} items`;
        profileOrderCount.textContent = `${orders.length} orders`;
        profileMemberSince.textContent = `Member since ${currentUser.memberSince}`;
    } else {
        profileName.textContent = 'Guest User';
        profileEmail.textContent = 'Not logged in';
        profileCartCount.textContent = `${totalItems} items`;
        profileOrderCount.textContent = `${orders.length} orders`;
        profileMemberSince.textContent = 'Not a member';
    }
}

// Load and display notifications
function loadNotifications() {
    const notifications = getNotifications();
    notificationsList.innerHTML = '';
    
    if (notifications.length === 0) {
        notificationsList.innerHTML = '<p>No notifications</p>';
        return;
    }
    
    notifications.forEach(notification => {
        // Format date
        const notifDate = new Date(notification.date);
        const timeAgo = getTimeAgo(notifDate);
        
        const notificationItem = document.createElement('div');
        notificationItem.className = 'notification-item';
        notificationItem.innerHTML = `
            <i class="fas fa-${notification.read ? 'envelope-open' : 'envelope'}"></i>
            <div class="notification-content">
                <p><strong>${notification.title}</strong></p>
                <p>${notification.message}</p>
                <small>${timeAgo}</small>
            </div>
        `;
        
        notificationItem.addEventListener('click', function() {
            markNotificationAsRead(notification.id);
            loadNotifications();
            updateNotificationCount();
        });
        
        notificationsList.appendChild(notificationItem);
    });
}

// Get time ago string
function getTimeAgo(date) {
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    
    return date.toLocaleDateString();
}

// Update notification count badge
function updateNotificationCount() {
    const count = getUnreadNotificationCount();
    notificationCount.textContent = count;
    notificationCount.style.display = count > 0 ? 'flex' : 'none';
}

// Mark all notifications as read
function markAllNotificationsAsRead() {
    const notifications = getNotifications();
    notifications.forEach(notification => {
        markNotificationAsRead(notification.id);
    });
    updateNotificationCount();
}

// Load user settings
function loadSettings() {
    if (currentUser && currentUser.settings) {
        emailNotifications.checked = currentUser.settings.emailNotifications;
        orderNotifications.checked = currentUser.settings.orderNotifications;
        darkModeToggle.checked = currentUser.settings.darkMode;
        currencySelect.value = currentUser.settings.currency;
        
        // Apply dark mode if enabled
        if (currentUser.settings.darkMode) {
            document.body.classList.add('dark-mode');
        }
    }
}

// Save user settings
function saveSettings() {
    if (currentUser) {
        currentUser.settings = {
            emailNotifications: emailNotifications.checked,
            orderNotifications: orderNotifications.checked,
            darkMode: darkModeToggle.checked,
            currency: currencySelect.value
        };
        saveCurrentUser(currentUser);
        
        showNotification('Settings saved', 'success');
    } else {
        showNotification('Please login to save settings', 'error');
    }
}

// Toggle dark mode
function toggleDarkMode() {
    if (darkModeToggle.checked) {
        document.body.classList.add('dark-mode');
    } else {
        document.body.classList.remove('dark-mode');
    }
    
    saveSettings();
}

// Show notification message
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification-message ${type}`;
    notification.textContent = message;
    
    // Style the notification based on type
    const styles = {
        position: 'fixed',
        top: '20px',
        right: '20px',
        padding: '15px 20px',
        borderRadius: '6px',
        color: 'white',
        zIndex: '1003',
        boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
    };
    
    // Set background color based on type
    if (type === 'success') {
        styles.backgroundColor = '#4CAF50';
    } else if (type === 'error') {
        styles.backgroundColor = '#f44336';
    } else if (type === 'info') {
        styles.backgroundColor = '#2196F3';
    } else {
        styles.backgroundColor = '#4a6fa5';
    }
    
    // Apply styles
    Object.assign(notification.style, styles);
    
    // Add animation
    notification.style.animation = 'slideIn 0.3s ease-out';
    
    // Add to page
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}