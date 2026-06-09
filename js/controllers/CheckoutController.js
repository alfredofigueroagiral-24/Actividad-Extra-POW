/* ==========================================================================
   --- CONTROLADOR DEL CHECKOUT (js/controllers/CheckoutController.js) ---
   Valida datos de tarjeta, genera órdenes y sincroniza la cola offline
   ========================================================================== */

import { CheckoutView } from '../views/CheckoutView.js';
import { ProductModel } from '../models/ProductModel.js';
import { UserModel } from '../models/UserModel.js';

export class CheckoutController {
    constructor(cartController, onSuccess) {
        this.cartController = cartController;
        this.productModel = new ProductModel();
        this.userModel = new UserModel();
        this.view = new CheckoutView();
        this.onSuccess = onSuccess; // callback para navegar de vuelta al catálogo
    }

    init() {
        const items = this.cartController.model.getCartItems();
        if (items.length === 0) {
            alert('Tu carrito está vacío. Agrega productos antes de proceder al pago.');
            return;
        }

        const total = this.cartController.model.getTotal();

        // Pre-rellenar con datos del usuario si hay sesión activa
        const user = this.userModel.getCurrentUser();
        this.view.render(items, total);
        this._prefillUserData(user);
        this.bindEvents();
    }

    _prefillUserData(user) {
        if (!user) return;
        const nameInput = document.getElementById('ch-name');
        const emailInput = document.getElementById('ch-email');
        const addressInput = document.getElementById('ch-address');
        if (nameInput) nameInput.value = user.name || '';
        if (emailInput) emailInput.value = user.email || '';
        if (addressInput) addressInput.value = user.address || '';
    }

    bindEvents() {
        document.getElementById('btn-back-to-cart')?.addEventListener('click', () => {
            // Volver: mostrar el catálogo y abrir el carrito
            if (this.onSuccess) this.onSuccess('catalog');
            setTimeout(() => this.cartController.view.toggleCart(), 100);
        });

        document.getElementById('checkout-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.processPayment();
        });
    }

    processPayment() {
        const data = this.view.getFormData();
        const validationError = this.validatePaymentData(data);

        if (validationError) {
            this.view.showError(validationError);
            return;
        }

        // Construir la orden
        const items = this.cartController.model.getCartItems();
        const total = this.cartController.model.getTotal();
        const user = this.userModel.getCurrentUser();

        const order = {
            id: Date.now(),
            date: new Date().toLocaleString('es-VE'),
            items: items,
            total: total,
            customerName: data.name,
            customerEmail: data.email,
            address: data.address,
            status: 'Pendiente'
        };

        if (navigator.onLine) {
            // Guardar orden normalmente
            this.productModel.saveOrder(order);
            this._finalizeOrder(order);
        } else {
            // Modo OFFLINE: encolar para sincronizar después
            const offlineQueue = JSON.parse(localStorage.getItem('offline_queue')) || [];
            offlineQueue.push(order);
            localStorage.setItem('offline_queue', JSON.stringify(offlineQueue));
            this._finalizeOrder(order, true);
        }
    }

    _finalizeOrder(order, isOffline = false) {
        // Limpiar el carrito
        this.cartController.model.clearCart();
        this.cartController.refreshCart();

        // Mostrar pantalla de éxito
        this.view.showSuccess(order.id);

        if (isOffline) {
            setTimeout(() => {
                alert('⚠️ Estás Offline. Tu pedido ha sido guardado localmente y se procesará automáticamente cuando recuperes conexión a internet.');
            }, 500);
        }

        // Evento para volver a la tienda
        setTimeout(() => {
            document.getElementById('btn-continue-shopping')?.addEventListener('click', () => {
                if (this.onSuccess) this.onSuccess('landing');
            });
        }, 100);
    }

    validatePaymentData(data) {
        if (!data.name || data.name.length < 3) {
            return 'Por favor ingresa tu nombre completo.';
        }
        if (!data.email || !data.email.includes('@')) {
            return 'Por favor ingresa un correo electrónico válido.';
        }
        if (!data.address || data.address.length < 5) {
            return 'Por favor ingresa una dirección de envío válida.';
        }
        if (!data.cardNumber || data.cardNumber.length < 16) {
            return 'El número de tarjeta debe tener 16 dígitos.';
        }
        if (!/^\d+$/.test(data.cardNumber)) {
            return 'El número de tarjeta solo debe contener dígitos.';
        }
        if (!data.cardholder || data.cardholder.length < 3) {
            return 'Por favor ingresa el nombre del titular de la tarjeta.';
        }
        if (!data.expiry || !/^\d{2}\/\d{2}$/.test(data.expiry)) {
            return 'La fecha de vencimiento debe tener el formato MM/AA.';
        }
        const [month, year] = data.expiry.split('/').map(Number);
        const now = new Date();
        const expDate = new Date(2000 + year, month - 1);
        if (month < 1 || month > 12 || expDate < now) {
            return 'La fecha de vencimiento de la tarjeta no es válida.';
        }
        if (!data.cvv || data.cvv.length < 3) {
            return 'El CVV debe tener al menos 3 dígitos.';
        }
        return null; // Sin errores
    }
}
