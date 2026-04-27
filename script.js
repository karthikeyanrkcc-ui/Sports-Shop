// ==================== Cart Management ====================
let cart = [];

// Get cart count element
const cartCountElement = document.querySelector('.cart-count');

// Update cart display
function updateCartCount() {
    cartCountElement.textContent = cart.length;
    localStorage.setItem('cart', JSON.stringify(cart));
}

// Add to cart functionality
document.querySelectorAll('.btn-secondary').forEach((button, index) => {
    button.addEventListener('click', function(e) {
        e.preventDefault();
        
        // Get product details
        const productCard = this.closest('.product-card');
        const productName = productCard.querySelector('h4').textContent;
        const productPrice = productCard.querySelector('.price').textContent;
        
        // Create product object
        const product = {
            id: Date.now() + index,
            name: productName,
            price: productPrice,
            quantity: 1
        };
        
        // Add to cart
        const existingProduct = cart.find(item => item.name === productName);
        
        if (existingProduct) {
            existingProduct.quantity += 1;
        } else {
            cart.push(product);
        }
        
        // Update cart count
        updateCartCount();
        
        // Show success feedback
        showNotification(productName + ' added to cart!');
        
        // Animate button
        button.textContent = '✓ Added!';
        button.style.backgroundColor = '#22c55e';
        setTimeout(() => {
            button.textContent = 'Add to Cart';
            button.style.backgroundColor = '';
        }, 2000);
    });
});

// ==================== Notification System ====================
function showNotification(message) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: linear-gradient(135deg, #10b981, #059669);
        color: white;
        padding: 16px 24px;
        border-radius: 8px;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
        z-index: 1000;
        animation: slideInRight 0.3s ease;
        font-weight: 500;
    `;
    
    document.body.appendChild(notification);
    
    // Remove notification after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// ==================== Smooth Scroll Behavior ====================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        const href = this.getAttribute('href');
        if (href !== '#' && document.querySelector(href)) {
            e.preventDefault();
            const target = document.querySelector(href);
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// ==================== Product Card Animations ====================
const productCards = document.querySelectorAll('.product-card');
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.animation = 'fadeInUp 0.6s ease forwards';
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

productCards.forEach((card, index) => {
    card.style.opacity = '0';
    card.style.animationDelay = `${index * 0.1}s`;
    observer.observe(card);
});

// ==================== Cart Icon Interaction ====================
const cartIcon = document.querySelector('.cart-icon');
cartIcon.addEventListener('click', function() {
    if (cart.length === 0) {
        showNotification('Your cart is empty!');
    } else {
        showCartSummary();
    }
});

function showCartSummary() {
    let summary = 'Your Cart:\n\n';
    let total = 0;
    
    cart.forEach(item => {
        const price = parseFloat(item.price.replace('$', ''));
        const itemTotal = price * item.quantity;
        summary += `${item.name} x${item.quantity} = ${item.price}\n`;
        total += itemTotal;
    });
    
    summary += `\nTotal: $${total.toFixed(2)}`;
    
    // Create cart modal
    const modal = document.createElement('div');
    modal.className = 'cart-modal';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1000;
    `;
    
    const cartContent = document.createElement('div');
    cartContent.style.cssText = `
        background: white;
        padding: 2rem;
        border-radius: 10px;
        max-width: 400px;
        width: 90%;
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.3);
    `;
    
    cartContent.innerHTML = `
        <h3 style="margin-bottom: 1.5rem;">🛒 Shopping Cart</h3>
        <div style="max-height: 300px; overflow-y: auto; margin-bottom: 1.5rem;">
            ${cart.map(item => `
                <div style="display: flex; justify-content: space-between; padding: 0.75rem 0; border-bottom: 1px solid #e2e8f0;">
                    <div>
                        <p style="margin: 0; font-weight: 500;">${item.name}</p>
                        <small style="color: #64748b;">Qty: ${item.quantity}</small>
                    </div>
                    <p style="margin: 0; font-weight: 600; color: #ea580c;">${item.price}</p>
                </div>
            `).join('')}
        </div>
        <div style="border-top: 2px solid #e2e8f0; padding-top: 1rem; margin-bottom: 1.5rem;">
            <div style="display: flex; justify-content: space-between; font-size: 1.25rem; font-weight: 700;">
                <span>Total:</span>
                <span style="color: #ea580c;">$${calculateTotal()}</span>
            </div>
        </div>
        <button id="checkout-btn" style="width: 100%; padding: 12px; background: linear-gradient(135deg, #1e40af, #0f766e); color: white; border: none; border-radius: 6px; font-weight: 600; cursor: pointer; margin-bottom: 0.5rem;">
            Proceed to Checkout
        </button>
        <button id="close-cart" style="width: 100%; padding: 12px; background: #f1f5f9; color: #1e293b; border: none; border-radius: 6px; font-weight: 600; cursor: pointer;">
            Continue Shopping
        </button>
    `;
    
    modal.appendChild(cartContent);
    document.body.appendChild(modal);
    
    // Close modal functionality
    document.getElementById('close-cart').addEventListener('click', () => {
        modal.remove();
    });
    
    document.getElementById('checkout-btn').addEventListener('click', () => {
        modal.remove();
        showNotification('Proceeding to checkout... Thank you for shopping!');
        cart = [];
        updateCartCount();
    });
    
    // Close on outside click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.remove();
        }
    });
}

function calculateTotal() {
    return cart.reduce((total, item) => {
        const price = parseFloat(item.price.replace('$', ''));
        return total + (price * item.quantity);
    }, 0).toFixed(2);
}

// ==================== Load Cart from Storage ====================
function loadCart() {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
        updateCartCount();
    }
}

// ==================== Promo Code Functionality ====================
const promoSection = document.querySelector('.promo');
if (promoSection) {
    promoSection.style.cursor = 'pointer';
    promoSection.addEventListener('click', function() {
        const code = 'ELITE20';
        navigator.clipboard.writeText(code).then(() => {
            showNotification('Promo code copied: ' + code);
        });
    });
}

// ==================== Header Scroll Effect ====================
const header = document.querySelector('header');
let lastScroll = 0;

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    if (currentScroll <= 0) {
        header.style.boxShadow = 'var(--shadow)';
    } else if (currentScroll > lastScroll) {
        // Scrolling down
        header.style.transform = 'translateY(-100%)';
        header.style.transition = 'transform 0.3s ease';
    } else {
        // Scrolling up
        header.style.transform = 'translateY(0)';
        header.style.boxShadow = '0 10px 25px rgba(0, 0, 0, 0.15)';
    }
    
    lastScroll = currentScroll;
});

// ==================== Animations Setup ====================
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            opacity: 0;
            transform: translateX(100px);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }
    
    @keyframes slideOutRight {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(100px);
        }
    }
    
    @keyframes fadeInUp {
        from {
            opacity: 0;
            transform: translateY(30px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
`;
document.head.appendChild(style);

// ==================== Initialize ====================
document.addEventListener('DOMContentLoaded', () => {
    loadCart();
    console.log('Elite Sports Website Loaded! 🏀');
});
