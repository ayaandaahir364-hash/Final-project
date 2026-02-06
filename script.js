let navbar = document.querySelector('.navbar');
let cartContainer = document.querySelector('.cart-items-container');
let ordersContainer = document.querySelector('.orders-container'); // NEW
let cartList = document.querySelector('#cart-list');
let ordersListList = document.querySelector('#orders-list'); // NEW
let totalPriceEl = document.querySelector('#total-price');
let checkoutForm = document.querySelector('#checkout-form');

// State
let cart = JSON.parse(localStorage.getItem('cart-items')) || [];
let orders = JSON.parse(localStorage.getItem('orders')) || []; // NEW

// Mobile Menu
document.querySelector('#menu-btn').onclick = () => {
    navbar.classList.toggle('active');
    cartContainer.classList.remove('active');
    ordersContainer.classList.remove('active');
}

// Cart Toggle
document.querySelector('#cart-btn').onclick = () => {
    cartContainer.classList.toggle('active');
    navbar.classList.remove('active');
    ordersContainer.classList.remove('active');
}

document.querySelector('#close-cart-btn').onclick = () => {
    cartContainer.classList.remove('active');
}

// Orders Toggle // NEW
document.querySelector('#user-btn').onclick = () => {
    ordersContainer.classList.toggle('active');
    navbar.classList.remove('active');
    cartContainer.classList.remove('active');
    renderOrders(); // Render on open
}

document.querySelector('#close-orders-btn').onclick = () => {
    ordersContainer.classList.remove('active');
}

// Close on scroll
window.onscroll = () => {
    navbar.classList.remove('active');
    cartContainer.classList.remove('active');
    ordersContainer.classList.remove('active');
}


// --- Cart Logic ---

// Render Cart Items
function renderCart() {
    cartList.innerHTML = '';
    let total = 0;

    cart.forEach(item => {
        total += item.price * item.quantity;
        let cartItem = document.createElement('div');
        cartItem.classList.add('cart-item');
        cartItem.innerHTML = `
            <span class="fas fa-times" onclick="removeItem(${item.id})"></span>
            <img src="${item.image}" alt="">
            <div class="content">
                <h3>${item.name}</h3>
                <div class="price">$${item.price.toFixed(2)} x ${item.quantity}</div>
            </div>
        `;
        cartList.appendChild(cartItem);
    });

    totalPriceEl.innerText = total.toFixed(2);
    // Save to local storage
    localStorage.setItem('cart-items', JSON.stringify(cart));
}

// Add Item
function addToCart(id, name, price, image) {
    // Check if item already exists
    let existingItem = cart.find(item => item.id === id);
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ id, name, price, image, quantity: 1 });
    }
    renderCart();
    // Open cart to show feedback
    cartContainer.classList.add('active');
    navbar.classList.remove('active');
    ordersContainer.classList.remove('active');
}

// Remove Item
window.removeItem = (id) => {
    cart = cart.filter(item => item.id !== id);
    renderCart();
}

// Render Orders // NEW
function renderOrders() {
    ordersListList.innerHTML = '';

    // Sort orders by date (newest first)
    let sortedOrders = [...orders].reverse();

    if (sortedOrders.length === 0) {
        ordersListList.innerHTML = '<p style="text-align:center; font-size:1.5rem; color:#666; padding:2rem;">No previous orders found.</p>';
        return;
    }

    sortedOrders.forEach(order => {
        let orderBox = document.createElement('div');
        orderBox.classList.add('order-box');

        // Format Items List
        let itemsHtml = order.items.map(item => `<li>- ${item.name} x${item.quantity} ($${(item.price * item.quantity).toFixed(2)})</li>`).join('');

        orderBox.innerHTML = `
            <div class="order-header">
                <span class="date">${order.date}</span>
                <span class="total">$${order.total.toFixed(2)}</span>
            </div>
            <div class="order-items">
                <h4>Items:</h4>
                <ul>${itemsHtml}</ul>
            </div>
        `;
        ordersListList.appendChild(orderBox);
    });
}

// Attach Event Listeners to Buttons
document.querySelectorAll('.menu .box .btn').forEach((btn, index) => {
    btn.onclick = (e) => {
        e.preventDefault();
        let box = btn.parentElement;
        let image = box.querySelector('img').src;
        let name = box.querySelector('h3').innerText;
        let priceText = box.querySelector('.price').childNodes[0].nodeValue.trim();
        let price = parseFloat(priceText.replace('$', ''));

        addToCart(index, name, price, image);
    }
});


// Checkout Validation & Order Processing
checkoutForm.onsubmit = (e) => {
    e.preventDefault();
    let name = document.querySelector('#cart-name').value;
    let email = document.querySelector('#cart-email').value;

    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    if (name.trim() === '' || email.trim() === '') {
        alert("Please fill in all fields.");
        return;
    }

    if (!email.includes('@')) {
        alert("Please enter a valid email.");
        return;
    }

    // Process Order // NEW
    let total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    let newOrder = {
        id: Date.now(), // Simple unique ID
        date: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString(),
        items: [...cart], // Copy current cart
        total: total,
        customer: { name, email }
    };

    // Save to Orders
    orders.push(newOrder);
    localStorage.setItem('orders', JSON.stringify(orders));

    // Success Message & Reset
    alert(`Thank you ${name}! Your order has been placed and saved to your history.`);

    // Clear Cart
    cart = [];
    renderCart();
    checkoutForm.reset();

    // Close Cart & Open Orders
    cartContainer.classList.remove('active');
    ordersContainer.classList.add('active');
    renderOrders();
}

// Initial Render
renderCart();
