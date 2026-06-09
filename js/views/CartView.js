export class CartView {
    constructor() {
        // Creamos el contenedor del carrito dinámicamente si no existe
        if (!document.getElementById('cart-sidebar')) {
            const cartHTML = `
                <div id="cart-overlay" class="cart-overlay hidden"></div>
                <aside id="cart-sidebar" class="cart-sidebar hidden">
                    <div class="cart-header">
                        <h2>Tu Carrito</h2>
                        <button id="close-cart" class="btn-close"><i class="fas fa-times"></i></button>
                    </div>
                    <div id="cart-items" class="cart-items">
                        </div>
                    <div class="cart-footer">
                        <div class="cart-total">
                            <span>Total:</span>
                            <span id="cart-total-price">$0.00</span>
                        </div>
                        <button id="btn-checkout" class="btn-primary">Procesar Compra</button>
                    </div>
                </aside>
            `;
            document.body.insertAdjacentHTML('beforeend', cartHTML);
        }

        this.sidebar = document.getElementById('cart-sidebar');
        this.overlay = document.getElementById('cart-overlay');
        this.itemsContainer = document.getElementById('cart-items');
        this.totalPrice = document.getElementById('cart-total-price');
        this.badgeCount = document.getElementById('cart-count'); // El circulito del Navbar
    }

    toggleCart() {
        this.sidebar.classList.toggle('hidden');
        this.overlay.classList.toggle('hidden');
    }

    updateCartUI(cartItems, total, count) {
        // Actualizar la bolita roja de notificaciones del Navbar
        if (this.badgeCount) this.badgeCount.innerText = count;

        // Actualizar Total
        this.totalPrice.innerText = `$${total.toFixed(2)}`;

        // Renderizar Productos
        if (cartItems.length === 0) {
            this.itemsContainer.innerHTML = `
                <div class="empty-cart">
                    <i class="fas fa-shopping-bag"></i>
                    <p>Tu carrito está vacío</p>
                </div>`;
            return;
        }

        this.itemsContainer.innerHTML = cartItems.map(item => `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.title}" class="cart-item-img">
                <div class="cart-item-info">
                    <h4>${item.title.substring(0, 20)}...</h4>
                    <p>$${item.price.toFixed(2)}</p>
                    <div class="cart-item-controls">
                        <button class="btn-qty" data-action="decrease" data-id="${item.id}">-</button>
                        <span>${item.quantity}</span>
                        <button class="btn-qty" data-action="increase" data-id="${item.id}">+</button>
                    </div>
                </div>
                <button class="btn-remove" data-id="${item.id}"><i class="fas fa-trash"></i></button>
            </div>
        `).join('');
    }
}
