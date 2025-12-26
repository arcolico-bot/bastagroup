const sampleUsers = [
    {
        id: 1,
        name: "Juan Dela Cruz",
        email: "juan@example.com",
        password: "password123",
        memberSince: "2023-01-15",
        cart: [],
        orders: [],
        settings: {
            emailNotifications: true,
            orderNotifications: true,
            darkMode: false,
            currency: "PHP"
        }
    },
    {
        id: 2,
        name: "Maria Santos",
        email: "maria@example.com",
        password: "password123",
        memberSince: "2023-03-22",
        cart: [],
        orders: [],
        settings: {
            emailNotifications: true,
            orderNotifications: true,
            darkMode: false,
            currency: "PHP"
        }
    }
];


const products = [
    { 
        id: 1, 
        name: "Wireless Headphones", 
        price: 1500.00, 
        category: "Electronics",
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        description: "Noise-cancelling wireless headphones with 30-hour battery life."
    },
    { 
        id: 2, 
        name: "Smart Watch", 
        price: 3000.00, 
        category: "Electronics",
        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        description: "Smart watch with heart rate monitor and GPS tracking."
    },
    { 
        id: 3, 
        name: "Laptop Backpack", 
        price: 1200.00, 
        category: "Fashion",
        image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        description: "Water-resistant laptop backpack with USB charging port."
    },
    { 
        id: 4, 
        name: "Coffee Mug", 
        price: 100.00, 
        category: "Home",
        image: "https://images.unsplash.com/photo-1514228742587-6b1558fcf93a?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        description: "Ceramic coffee mug with heat-resistant handle."
    },
    { 
        id: 5, 
        name: "Bluetooth Speaker", 
        price: 1300.00, 
        category: "Electronics",
        image: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        description: "Portable Bluetooth speaker with 12-hour battery."
    },
    { 
        id: 6, 
        name: "USB-C Cable", 
        price: 550.00, 
        category: "Electronics",
        image: "https://images.unsplash.com/photo-1583394838336-acd977736f90?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        description: "Fast charging USB-C cable, 2 meters length."
    },
    { 
        id: 7, 
        name: "Power Bank", 
        price: 1100.00, 
        category: "Electronics",
        image: "https://images.unsplash.com/photo-1563013544-824ae1b704d3?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        description: "10000mAh power bank with dual USB ports."
    },
    { 
        id: 9, 
        name: "Running Shoes", 
        price: 2000.00, 
        category: "Fashion",
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        description: "Lightweight running shoes with cushioned soles."
    },
    { 
        id: 10, 
        name: "Desk Lamp", 
        price: 700.00, 
        category: "Home",
        image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        description: "LED desk lamp with adjustable brightness."
    }
];


let allNotifications = [
    {
        id: 1,
        userId: null,
        title: "Welcome to PinoyShop!",
        message: "Thank you for visiting our store. Enjoy your shopping!",
        date: new Date().toISOString(),
        read: false
    }
];


let currentUser = null;
let cart = [];
let orders = [];


function getCurrentUser() {
    const userData = localStorage.getItem('currentUser');
    if (userData) {
        currentUser = JSON.parse(userData);
        return currentUser;
    }
    return null;
}

function saveCurrentUser(user) {
    currentUser = user;
    localStorage.setItem('currentUser', JSON.stringify(user));
}

function logoutUser() {
    currentUser = null;
    localStorage.removeItem('currentUser');
}

function getCart() {
    if (currentUser) {
        return currentUser.cart || [];
    }
    return cart;
}

function saveCart(cartData) {
    if (currentUser) {
        currentUser.cart = cartData;
        saveCurrentUser(currentUser);
    } else {
        cart = cartData;
        localStorage.setItem('guestCart', JSON.stringify(cartData));
    }
}


function getOrders() {
    if (currentUser) {
        return currentUser.orders || [];
    }
    return orders;
}


function addOrder(order) {
    if (currentUser) {
        if (!currentUser.orders) {
            currentUser.orders = [];
        }
        currentUser.orders.unshift(order);
        saveCurrentUser(currentUser);
    } else {
        orders.unshift(order);
        localStorage.setItem('guestOrders', JSON.stringify(orders));
    }
    
    
    addNotification({
        title: "Order Placed",
        message: `Your order #${order.id} has been placed successfully.`,
        userId: currentUser ? currentUser.id : null
    });
}


function getNotifications() {
    return allNotifications.filter(notification => 
        notification.userId === null || 
        (currentUser && notification.userId === currentUser.id)
    );
}


function addNotification(notification) {
    const newNotification = {
        id: Date.now(),
        userId: notification.userId || null,
        title: notification.title,
        message: notification.message,
        date: new Date().toISOString(),
        read: false
    };
    
    allNotifications.unshift(newNotification);
    return newNotification;
}


function markNotificationAsRead(notificationId) {
    const notification = allNotifications.find(n => n.id === notificationId);
    if (notification) {
        notification.read = true;
    }
}


function getUnreadNotificationCount() {
    return getNotifications().filter(n => !n.read).length;
}


function initializeData() {

    const guestCart = localStorage.getItem('guestCart');
    if (guestCart) {
        cart = JSON.parse(guestCart);
    }
    
    const guestOrders = localStorage.getItem('guestOrders');
    if (guestOrders) {
        orders = JSON.parse(guestOrders);
    }
    
    getCurrentUser();
}

initializeData();