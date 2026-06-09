export class LandingView {
    constructor() {
        this.appContainer = document.getElementById('app');
    }

    /**
     * Renderiza la landing page completa
     * @param {Array} featuredProducts - Lista de los 3 o 4 productos mejor calificados
     */
    render(featuredProducts) {
        this.appContainer.innerHTML = `
            <section class="hero-banner">
                <div class="hero-content">
                    <span class="hero-tag">Nueva Colección 2026</span>
                    <h1>Define Tu Estilo Elegante y Atemporal</h1>
                    <p>Descubre piezas exclusivas diseñadas para destacar. Calidad premium con envíos a nivel nacional.</p>
                    <button id="hero-cta" class="btn-hero">Explorar Catálogo <i class="fas fa-arrow-right"></i></button>
                </div>
            </section>

            <section class="benefits-section">
                <div class="benefit-card">
                    <div class="benefit-icon"><i class="fas fa-shipping-fast"></i></div>
                    <h3>Envío Asegurado</h3>
                    <p>Despachamos tus prendas de forma rápida y segura a todo el país.</p>
                </div>
                <div class="benefit-card">
                    <div class="benefit-icon"><i class="fas fa-gem"></i></div>
                    <h3>Calidad Premium</h3>
                    <p>Materiales seleccionados de alta costura para garantizar durabilidad.</p>
                </div>
                <div class="benefit-card">
                    <div class="benefit-icon"><i class="fas fa-shield-alt"></i></div>
                    <h3>Pago Seguro</h3>
                    <p>Garantía de protección en cada una de tus transacciones virtuales.</p>
                </div>
            </section>

            <section class="featured-section">
                <div class="section-header">
                    <h2>Los Más Buscados</h2>
                    <p>Las prendas mejor valoradas por nuestra comunidad UCABISTA</p>
                </div>
                
                <div class="featured-grid">
                    ${featuredProducts.map(product => `
                        <div class="product-card" data-id="${product.id}">
                            <div class="product-img-wrapper">
                                <img src="${product.image}" alt="${product.title}">
                            </div>
                            <div class="product-info">
                                <span class="product-category">${product.category}</span>
                                <h3 class="product-title">${product.title}</h3>
                                <div class="product-rating">
                                    <i class="fas fa-star"></i> <span>${product.rating?.rate || '4.5'}</span>
                                </div>
                                <p class="product-price">$${product.price.toFixed(2)}</p>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </section>

            <section class="testimonials-section">
                <div class="section-header">
                    <h2>Opiniones de Clientes</h2>
                </div>
                <div class="testimonials-grid">
                    <div class="testimonial-card">
                        <div class="stars"><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i></div>
                        <p>"La chaqueta de mezclilla superó mis expectativas. El corte es perfecto y la atención al cliente de primera."</p>
                        <h4>- Carlos Mendoza</h4>
                    </div>
                    <div class="testimonial-card">
                        <div class="stars"><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i></div>
                        <p>"Me encanta el enfoque minimalista de la tienda. El pedido me llegó en menos de 48 horas en Caracas."</p>
                        <h4>- Valeria Gomez</h4>
                    </div>
                </div>
            </section>

            <section class="newsletter-section">
                <div class="newsletter-box">
                    <h2>Únete a Nuestro Club Premium</h2>
                    <p>Suscríbete para recibir acceso exclusivo a colecciones cápsula y descuentos de temporada.</p>
                    <form id="newsletter-form">
                        <input type="email" id="newsletter-email" placeholder="Introduce tu correo electrónico" required>
                        <button type="submit" class="btn-subscribe">Suscribirse</button>
                    </form>
                </div>
            </section>
        `;
    }
}
