import { CartModel } from '../models/CartModel.js';
import { CartView } from '../views/CartView.js';

export class CartController {
    constructor() {
        this.model = new CartModel();
        this.view = new CartView();
        this._onCheckout = null; // callback inyectado por app.js

        this.init();
    }

    setCheckoutCallback(cb) {
        this._onCheckout = cb;
    }

    init() {
        this.refreshCart();
        this.bindEvents();
    }

    bindEvents() {
        const btnCart = document.getElementById('btn-cart');
        if (btnCart) {
            btnCart.addEventListener('click', (e) => {
                e.preventDefault();
                this.view.toggleCart();
            });
        }

        const closeCart = document.getElementById('close-cart');
        const cartOverlay = document.getElementById('cart-overlay');
        const cartItems = document.getElementById('cart-items');
        const btnCheckout = document.getElementById('btn-checkout');

        if (closeCart) closeCart.addEventListener('click', () => this.view.toggleCart());
        if (cartOverlay) cartOverlay.addEventListener('click', () => this.view.toggleCart());

        if (cartItems) {
            cartItems.addEventListener('click', (e) => {
                const btnQty = e.target.closest('.btn-qty');
                const btnRemove = e.target.closest('.btn-remove');

                if (btnQty) {
                    this.model.updateQuantity(btnQty.dataset.id, btnQty.dataset.action);
                    this.refreshCart();
                }

                if (btnRemove) {
                    this.model.removeFromCart(btnRemove.dataset.id);
                    this.refreshCart();
                }
            });
        }

        if (btnCheckout) {
            btnCheckout.addEventListener('click', () => this.handleCheckout());
        }

        // Sincronizar cola offline cuando vuelve conexión
        window.addEventListener('online', () => this._syncOfflineQueue());
    }

    addProduct(product) {
        this.model.addToCart(product);
        this.refreshCart();
        this.view.toggleCart();
    }

    refreshCart() {
        this.view.updateCartUI(
            this.model.getCartItems(),
            this.model.getTotal(),
            this.model.getCartCount()
        );
    }

    handleCheckout() {
        const items = this.model.getCartItems();
        if (items.length === 0) {
            alert('Agrega productos al carrito antes de comprar.');
            return;
        }

        // Cerrar sidebar del carrito y abrir el checkout
        this.view.toggleCart();

        if (this._onCheckout) {
            this._onCheckout();
        }
    }

    // Sincronización automática de órdenes offline al recuperar conexión
    _syncOfflineQueue() {
        const queue = JSON.parse(localStorage.getItem('offline_queue')) || [];
        if (queue.length === 0) return;

        // Importamos dinámicamente para no crear dependencia circular
        import('../models/ProductModel.js').then(({ ProductModel }) => {
            const productModel = new ProductModel();
            queue.forEach(order => productModel.saveOrder(order));
            localStorage.removeItem('offline_queue');

            // Notificación visual
            const toast = document.createElement('div');
            toast.className = 'admin-toast success show';
            toast.style.cssText = 'position:fixed;bottom:80px;right:20px;z-index:9999;';
            toast.innerHTML = `<i class="fas fa-wifi"></i> <span>¡Conexión restaurada! ${queue.length} orden(es) sincronizada(s) exitosamente.</span>`;
            document.body.appendChild(toast);
            setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 300); }, 4000);
        });
    }
}