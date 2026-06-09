/* ==========================================================================
   --- VISTA DEL CHECKOUT (js/views/CheckoutView.js) ---
   Pasarela de pago simulada con validación de tarjeta
   ========================================================================== */

export class CheckoutView {
    constructor() {
        this.appContainer = document.getElementById('app');
    }

    render(cartItems, total) {
        this.appContainer.innerHTML = `
            <div class="checkout-container">
                <div class="checkout-header">
                    <h1><i class="fas fa-lock"></i> Pago Seguro</h1>
                    <p>Tu pedido está protegido con encriptación SSL simulada</p>
                </div>

                <div class="checkout-grid">
                    <!-- RESUMEN DE ORDEN -->
                    <div class="order-summary">
                        <h3>Resumen de tu Orden</h3>
                        <div class="summary-items">
                            ${cartItems.map(item => `
                                <div class="summary-item">
                                    <img src="${item.image}" alt="${item.title}" class="summary-img">
                                    <div class="summary-info">
                                        <p>${item.title.substring(0, 35)}${item.title.length > 35 ? '...' : ''}</p>
                                        <span>x${item.quantity} — $${(item.price * item.quantity).toFixed(2)}</span>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                        <div class="summary-total">
                            <div class="total-row">
                                <span>Subtotal</span>
                                <span>$${total.toFixed(2)}</span>
                            </div>
                            <div class="total-row">
                                <span>Envío</span>
                                <span class="free-shipping">GRATIS</span>
                            </div>
                            <div class="total-row grand-total">
                                <span>Total</span>
                                <strong>$${total.toFixed(2)}</strong>
                            </div>
                        </div>
                    </div>

                    <!-- FORMULARIO DE PAGO -->
                    <div class="payment-form-wrapper">
                        <form id="checkout-form" novalidate>
                            <!-- Información personal -->
                            <div class="form-section">
                                <h3><i class="fas fa-user"></i> Información Personal</h3>
                                <div class="form-grid-2">
                                    <div class="form-group">
                                        <label for="ch-name">Nombre Completo *</label>
                                        <input type="text" id="ch-name" required placeholder="Juan Pérez">
                                    </div>
                                    <div class="form-group">
                                        <label for="ch-email">Correo Electrónico *</label>
                                        <input type="email" id="ch-email" required placeholder="correo@ejemplo.com">
                                    </div>
                                </div>
                                <div class="form-group">
                                    <label for="ch-address">Dirección de Envío *</label>
                                    <input type="text" id="ch-address" required placeholder="Av. Principal, Casa/Apto, Ciudad">
                                </div>
                            </div>

                            <!-- Datos de la tarjeta -->
                            <div class="form-section">
                                <h3><i class="fas fa-credit-card"></i> Datos de Pago</h3>

                                <div class="card-preview" id="card-preview">
                                    <div class="card-chip"><i class="fas fa-microchip"></i></div>
                                    <div class="card-number-preview" id="card-number-preview">•••• •••• •••• ••••</div>
                                    <div class="card-bottom">
                                        <div>
                                            <small>TITULAR</small>
                                            <div id="card-name-preview">NOMBRE APELLIDO</div>
                                        </div>
                                        <div>
                                            <small>VENCE</small>
                                            <div id="card-expiry-preview">MM/AA</div>
                                        </div>
                                        <div class="card-brand">
                                            <i class="fab fa-cc-visa"></i>
                                        </div>
                                    </div>
                                </div>

                                <div class="form-group">
                                    <label for="ch-card-number">Número de Tarjeta *</label>
                                    <div class="input-with-icon">
                                        <i class="fas fa-credit-card"></i>
                                        <input type="text" id="ch-card-number" maxlength="19" 
                                               placeholder="1234 5678 9012 3456" required autocomplete="cc-number">
                                    </div>
                                </div>
                                <div class="form-grid-3">
                                    <div class="form-group col-span-2">
                                        <label for="ch-cardholder">Nombre del Titular *</label>
                                        <input type="text" id="ch-cardholder" required 
                                               placeholder="Como aparece en la tarjeta">
                                    </div>
                                    <div class="form-group">
                                        <label for="ch-expiry">Vencimiento *</label>
                                        <input type="text" id="ch-expiry" maxlength="5" 
                                               placeholder="MM/AA" required>
                                    </div>
                                </div>
                                <div class="form-group" style="max-width: 140px;">
                                    <label for="ch-cvv">CVV *</label>
                                    <div class="input-with-icon">
                                        <i class="fas fa-lock"></i>
                                        <input type="text" id="ch-cvv" maxlength="4" 
                                               placeholder="•••" required>
                                    </div>
                                </div>
                            </div>

                            <div id="checkout-error" class="checkout-error hidden"></div>

                            <div class="checkout-actions">
                                <button type="button" id="btn-back-to-cart" class="btn-checkout-back">
                                    <i class="fas fa-arrow-left"></i> Volver
                                </button>
                                <button type="submit" class="btn-checkout-pay">
                                    <i class="fas fa-shield-alt"></i> Confirmar Compra — $${total.toFixed(2)}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        `;

        this._initCardPreview();
    }

    _initCardPreview() {
        const numberInput = document.getElementById('ch-card-number');
        const nameInput = document.getElementById('ch-cardholder');
        const expiryInput = document.getElementById('ch-expiry');

        const numberPreview = document.getElementById('card-number-preview');
        const namePreview = document.getElementById('card-name-preview');
        const expiryPreview = document.getElementById('card-expiry-preview');

        if (!numberInput) return;

        // Formatear número con espacios
        numberInput.addEventListener('input', (e) => {
            let val = e.target.value.replace(/\D/g, '').substring(0, 16);
            val = val.replace(/(.{4})/g, '$1 ').trim();
            e.target.value = val;
            numberPreview.textContent = val.padEnd(19, '•').replace(/•/g, '•') || '•••• •••• •••• ••••';
        });

        nameInput?.addEventListener('input', (e) => {
            namePreview.textContent = e.target.value.toUpperCase() || 'NOMBRE APELLIDO';
        });

        expiryInput?.addEventListener('input', (e) => {
            let val = e.target.value.replace(/\D/g, '').substring(0, 4);
            if (val.length >= 2) val = val.substring(0, 2) + '/' + val.substring(2);
            e.target.value = val;
            expiryPreview.textContent = val || 'MM/AA';
        });
    }

    showSuccess(orderId) {
        this.appContainer.innerHTML = `
            <div class="success-container">
                <div class="success-card">
                    <div class="success-icon">
                        <i class="fas fa-check-circle"></i>
                    </div>
                    <h2>¡Compra Exitosa!</h2>
                    <p>Tu pedido <strong>#${orderId.toString().slice(-6)}</strong> ha sido procesado correctamente.</p>
                    <p class="success-sub">Recibirás una confirmación en tu correo. Puedes seguir el estado en tu historial de compras.</p>
                    <div class="success-steps">
                        <div class="step active"><i class="fas fa-check"></i><span>Confirmado</span></div>
                        <div class="step-line"></div>
                        <div class="step"><i class="fas fa-box"></i><span>Preparando</span></div>
                        <div class="step-line"></div>
                        <div class="step"><i class="fas fa-truck"></i><span>En camino</span></div>
                        <div class="step-line"></div>
                        <div class="step"><i class="fas fa-home"></i><span>Entregado</span></div>
                    </div>
                    <button id="btn-continue-shopping" class="btn-primary" style="margin-top: 30px; max-width: 300px;">
                        <i class="fas fa-shopping-bag"></i> Seguir Comprando
                    </button>
                </div>
            </div>
        `;
    }

    showError(msg) {
        const errEl = document.getElementById('checkout-error');
        if (errEl) {
            errEl.textContent = msg;
            errEl.classList.remove('hidden');
            setTimeout(() => errEl.classList.add('hidden'), 4000);
        }
    }

    getFormData() {
        return {
            name: document.getElementById('ch-name')?.value.trim(),
            email: document.getElementById('ch-email')?.value.trim(),
            address: document.getElementById('ch-address')?.value.trim(),
            cardNumber: document.getElementById('ch-card-number')?.value.replace(/\s/g, ''),
            cardholder: document.getElementById('ch-cardholder')?.value.trim(),
            expiry: document.getElementById('ch-expiry')?.value.trim(),
            cvv: document.getElementById('ch-cvv')?.value.trim()
        };
    }
}
