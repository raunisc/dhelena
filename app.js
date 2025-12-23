/**
 * App logic for "Doçuras da Helena" digital menu.
 * Handles Cart, Checkout, and WhatsApp generation.
 */

const WHATSAPP_NUMBER = "5571999391758";

// Cart State
let cart = [];

document.addEventListener('DOMContentLoaded', () => {
    initSparkles();
    initCartHandlers();
});

function initCartHandlers() {
    // Add items
    document.querySelectorAll('.add-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const li = e.target.closest('li');
            const section = li.closest('.menu-section');
            const itemName = li.getAttribute('data-name');
            const price = parseFloat(section.getAttribute('data-price'));
            
            addToCart(itemName, price);
            
            // Visual feedback
            const rect = btn.getBoundingClientRect();
            createSparkle(rect.left + rect.width / 2, rect.top + rect.height / 2);
        });
    });

    // View Cart / Checkout
    const viewCartBtn = document.getElementById('view-cart-btn');
    const checkoutBtnTop = document.getElementById('checkout-btn-top');
    const modal = document.getElementById('checkout-modal');
    const closeModal = document.querySelector('.close-modal');

    const openCart = () => {
        renderCartItems();
        modal.style.display = 'flex';
    };

    viewCartBtn.addEventListener('click', openCart);
    checkoutBtnTop.addEventListener('click', openCart);

    closeModal.addEventListener('click', () => {
        modal.style.display = 'none';
    });

    window.addEventListener('click', (e) => {
        if (e.target === modal) modal.style.display = 'none';
    });

    // Handle Order Type Toggle
    const orderTypeSelect = document.getElementById('order-type');
    const deliveryFields = document.getElementById('delivery-fields');
    const addressInput = document.getElementById('cust-address');

    orderTypeSelect.addEventListener('change', () => {
        if (orderTypeSelect.value === 'entrega') {
            deliveryFields.classList.remove('hidden');
            addressInput.setAttribute('required', 'required');
        } else {
            deliveryFields.classList.add('hidden');
            addressInput.removeAttribute('required');
        }
    });

    // Handle Payment Method Toggle (Cash change)
    const paymentSelect = document.getElementById('payment-method');
    const changeField = document.getElementById('change-field');
    paymentSelect.addEventListener('change', () => {
        if (paymentSelect.value === 'Dinheiro') {
            changeField.classList.remove('hidden');
        } else {
            changeField.classList.add('hidden');
        }
    });

    // Finalize Checkout
    const checkoutForm = document.getElementById('checkout-form');
    checkoutForm.addEventListener('submit', (e) => {
        e.preventDefault();
        sendToWhatsApp();
    });
}

function addToCart(name, price) {
    const existing = cart.find(item => item.name === name);
    if (existing) {
        existing.qty++;
    } else {
        cart.push({ name, price, qty: 1 });
    }
    updateCartUI();
}

function updateCartUI() {
    const totalItems = cart.reduce((acc, item) => acc + item.qty, 0);
    const totalPrice = cart.reduce((acc, item) => acc + (item.price * item.qty), 0);

    const topBar = document.getElementById('top-cart-bar');
    const floatingCart = document.getElementById('floating-cart');
    const cartCountBadge = document.querySelector('.cart-count-badge');
    const cartTotalBadge = document.getElementById('cart-total-badge');

    if (totalItems > 0) {
        topBar.classList.remove('hidden');
        floatingCart.classList.remove('hidden');
        cartCountBadge.textContent = totalItems;
        cartTotalBadge.textContent = `R$ ${totalPrice.toFixed(2).replace('.', ',')}`;
    } else {
        topBar.classList.add('hidden');
        floatingCart.classList.add('hidden');
        document.getElementById('checkout-modal').style.display = 'none';
    }
}

function renderCartItems() {
    const container = document.getElementById('cart-items-review');
    const totalValueSpan = document.getElementById('modal-total-value');
    
    container.innerHTML = '';
    
    if (cart.length === 0) {
        container.innerHTML = '<p style="text-align:center; padding: 20px;">Seu carrinho está vazio.</p>';
        totalValueSpan.textContent = 'R$ 0,00';
        return;
    }

    let total = 0;
    cart.forEach((item, index) => {
        const itemTotal = item.price * item.qty;
        total += itemTotal;
        
        const row = document.createElement('div');
        row.className = 'cart-item-row';
        row.innerHTML = `
            <div>
                <strong>${item.name}</strong><br>
                <small>R$ ${item.price.toFixed(2).replace('.', ',')}</small>
            </div>
            <div class="cart-item-controls">
                <button class="qty-btn" onclick="window.changeQty(${index}, -1)">-</button>
                <span>${item.qty}</span>
                <button class="qty-btn" onclick="window.changeQty(${index}, 1)">+</button>
            </div>
        `;
        container.appendChild(row);
    });

    totalValueSpan.textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;
}

// Global scope for onclick
window.changeQty = (index, delta) => {
    cart[index].qty += delta;
    if (cart[index].qty <= 0) {
        cart.splice(index, 1);
    }
    updateCartUI();
    renderCartItems();
};

function sendToWhatsApp() {
    const name = document.getElementById('cust-name').value;
    const orderType = document.getElementById('order-type').value;
    const address = document.getElementById('cust-address').value;
    const payment = document.getElementById('payment-method').value;
    const change = document.getElementById('cash-change').value;

    let total = 0;
    let itemsList = '';
    
    // Formatting for thermal printers (simple, vertical, dashed lines)
    const line = "--------------------------------";
    
    itemsList += `${line}\n`;
    cart.forEach(item => {
        const subtotal = item.price * item.qty;
        total += subtotal;
        itemsList += `${item.qty}x ${item.name}\n   Subtotal: R$ ${subtotal.toFixed(2).replace('.', ',')}\n`;
    });
    itemsList += `${line}\n`;

    let message = `🧁 *NOVO PEDIDO - Doçuras da Helena* 🧁\n\n`;
    message += `*CLIENTE:* ${name}\n`;
    message += `*PEDIDO:* ${orderType.toUpperCase()}\n`;
    
    if (orderType === 'entrega') {
        message += `*ENDEREÇO:* ${address}\n`;
    }
    
    message += `\n*ITENS:*\n${itemsList}`;
    message += `*TOTAL:* R$ ${total.toFixed(2).replace('.', ',')}\n`;
    message += `*PAGAMENTO:* ${payment}\n`;
    
    if (payment === 'Dinheiro' && change) {
        message += `*TROCO PARA:* R$ ${change}\n`;
    }
    
    message += `\n${line}\n`;
    message += `_Aguardando confirmação..._`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`;
    
    window.open(whatsappUrl, '_blank');
}

// Sparkles Logic
function initSparkles() {
    const container = document.querySelector('.sparkle-container');
    
    setInterval(() => {
        createSparkle(
            Math.random() * window.innerWidth,
            Math.random() * 200 // Top area
        );
    }, 4000);

    document.addEventListener('touchstart', (e) => {
        const touch = e.touches[0];
        for (let i = 0; i < 3; i++) {
            createSparkle(touch.pageX, touch.pageY);
        }
    });

    document.addEventListener('mousedown', (e) => {
        for (let i = 0; i < 3; i++) {
            createSparkle(e.pageX, e.pageY);
        }
    });
}

function createSparkle(x, y) {
    const sparkle = document.createElement('div');
    sparkle.className = 'sparkle';
    const size = Math.random() * 4 + 2;
    sparkle.style.width = `${size}px`;
    sparkle.style.height = `${size}px`;
    const offsetX = (Math.random() - 0.5) * 40;
    const offsetY = (Math.random() - 0.5) * 40;
    sparkle.style.left = `${x + offsetX}px`;
    sparkle.style.top = `${y + offsetY}px`;
    const isGold = Math.random() > 0.7;
    sparkle.style.backgroundColor = isGold ? '#ffd700' : '#ffffff';
    sparkle.style.boxShadow = `0 0 ${size * 2}px ${sparkle.style.backgroundColor}`;
    document.body.appendChild(sparkle);
    setTimeout(() => sparkle.remove(), 1500);
}