export class CartModel {
    constructor() {
        this.cart = JSON.parse(localStorage.getItem('cart')) || [];
        this.offlineQueue = JSON.parse(localStorage.getItem('offline_queue')) || [];
    }

    saveCart() {
        localStorage.setItem('cart', JSON.stringify(this.cart));
    }

    addToCart(product) {
        const existingItem = this.cart.find(item => item.id === product.id);
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.cart.push({ ...product, quantity: 1 });
        }
        this.saveCart();
    }

    removeFromCart(productId) {
        this.cart = this.cart.filter(item => item.id !== parseInt(productId));
        this.saveCart();
    }

    updateQuantity(productId, action) {
        const item = this.cart.find(item => item.id === parseInt(productId));
        if (item) {
            if (action === 'increase') item.quantity += 1;
            if (action === 'decrease' && item.quantity > 1) item.quantity -= 1;
        }
        this.saveCart();
    }

    clearCart() {
        this.cart = [];
        this.saveCart();
    }

    getCartItems() {
        return this.cart;
    }

    getTotal() {
        return this.cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    getCartCount() {
        return this.cart.reduce((count, item) => count + item.quantity, 0);
    }

    // LÓGICA OFFLINE: Guarda la compra si no hay internet
    saveOfflineOrder(orderData) {
        this.offlineQueue.push(orderData);
        localStorage.setItem('offline_queue', JSON.stringify(this.offlineQueue));
    }
}
