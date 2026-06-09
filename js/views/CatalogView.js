import { ProductModel } from '../models/ProductModel.js';

export class CatalogView {
    constructor() {
        this.appContainer = document.getElementById('app');
    }

    renderBase(categories) {
        const categoryOptions = categories.map(c =>
            `<option value="${c}">${c.charAt(0).toUpperCase() + c.slice(1)}</option>`
        ).join('');

        this.appContainer.innerHTML = `
            <div class="catalog-container">
                <aside class="catalog-sidebar">
                    <h2>Filtros</h2>

                    <div class="filter-group">
                        <label for="search-input">Buscar</label>
                        <div class="search-box">
                            <i class="fas fa-search"></i>
                            <input type="text" id="search-input" placeholder="Nombre, categoría...">
                        </div>
                    </div>

                    <div class="filter-group">
                        <label for="category-select">Categoría</label>
                        <select id="category-select" class="custom-select">
                            <option value="all">Todas las categorías</option>
                            ${categoryOptions}
                        </select>
                    </div>

                    <div class="filter-group">
                        <label>Rango de Precio</label>
                        <div class="price-range">
                            <div class="price-inputs">
                                <div class="price-input-wrap">
                                    <span>$</span>
                                    <input type="number" id="price-min" placeholder="Mín" min="0">
                                </div>
                                <span class="price-separator">–</span>
                                <div class="price-input-wrap">
                                    <span>$</span>
                                    <input type="number" id="price-max" placeholder="Máx" min="0">
                                </div>
                            </div>
                            <button id="btn-apply-price" class="btn-filter-apply">
                                <i class="fas fa-filter"></i> Aplicar
                            </button>
                        </div>
                    </div>

                    <div class="filter-group">
                        <label for="sort-select">Ordenar por</label>
                        <select id="sort-select" class="custom-select">
                            <option value="default">Por defecto</option>
                            <option value="price-asc">Precio: Menor a Mayor</option>
                            <option value="price-desc">Precio: Mayor a Menor</option>
                            <option value="rating">Mejor Valorados</option>
                            <option value="name">Nombre A-Z</option>
                        </select>
                    </div>
                </aside>

                <main class="catalog-main">
                    <div class="catalog-header">
                        <h2>Colección Completa</h2>
                        <p id="results-count">Cargando inventario...</p>
                    </div>
                    <div id="products-grid" class="featured-grid"></div>
                </main>
            </div>
        `;
    }

    renderProducts(products) {
        const grid = document.getElementById('products-grid');
        const count = document.getElementById('results-count');
        const productModel = new ProductModel();

        if (count) count.innerText = `Mostrando ${products.length} producto(s)`;

        if (products.length === 0) {
            grid.innerHTML = `
                <div class="no-results">
                    <i class="fas fa-box-open" style="font-size: 40px; margin-bottom: 15px; color: var(--text-secondary);"></i>
                    <h3>Sin resultados</h3>
                    <p>No encontramos productos que coincidan con tu búsqueda.</p>
                </div>
            `;
            return;
        }

        grid.innerHTML = products.map(product => this._renderProductCard(product, productModel)).join('');
    }

    _renderProductCard(product, productModel) {
        const reviews = productModel.getReviews(product.id);
        const ratingDisplay = product.rating?.rate || '4.0';
        const reviewCount = reviews.length;

        // Estrellas del rating display (no interactivas)
        const fullStars = Math.round(ratingDisplay);
        const starsHTML = Array.from({ length: 5 }, (_, i) =>
            `<i class="fas fa-star${i < fullStars ? '' : '-o'}"></i>`
        ).join('');

        const latestReviews = reviews.slice(-2).reverse();

        return `
            <div class="product-card" data-id="${product.id}">
                <div class="product-img-wrapper">
                    <img src="${product.image}" alt="${product.title}" loading="lazy">
                    <div class="product-overlay">
                        <button class="btn-quick-add btn-add-cart" data-id="${product.id}">
                            <i class="fas fa-cart-plus"></i> Añadir
                        </button>
                    </div>
                </div>
                <div class="product-info">
                    <span class="product-category">${product.category}</span>
                    <h3 class="product-title" title="${product.title}">${product.title}</h3>
                    <div class="product-rating">
                        <div class="stars-display">${starsHTML}</div>
                        <span>${ratingDisplay} (${reviewCount} reseñas)</span>
                    </div>
                    <div class="product-footer">
                        <p class="product-price">$${parseFloat(product.price).toFixed(2)}</p>
                        <div class="product-actions">
                            <button class="btn-primary btn-add-cart" data-id="${product.id}">
                                <i class="fas fa-cart-plus"></i> Añadir
                            </button>
                        </div>
                    </div>

                    <!-- RESEÑAS -->
                    <div class="reviews-section" id="reviews-${product.id}">
                        <button class="btn-review" data-id="${product.id}">
                            <i class="fas fa-comment-stars"></i> Dejar reseña
                        </button>

                        <div class="review-form-wrapper hidden" id="review-form-${product.id}">
                            <form class="review-form" data-product-id="${product.id}">
                                <div class="star-rating-input" data-selected="0">
                                    <i class="fas fa-star" data-value="1"></i>
                                    <i class="fas fa-star" data-value="2"></i>
                                    <i class="fas fa-star" data-value="3"></i>
                                    <i class="fas fa-star" data-value="4"></i>
                                    <i class="fas fa-star" data-value="5"></i>
                                </div>
                                <textarea class="review-comment" placeholder="Escribe tu experiencia..." rows="2"></textarea>
                                <button type="submit" class="btn-submit-review">
                                    <i class="fas fa-paper-plane"></i> Publicar
                                </button>
                            </form>
                        </div>

                        ${latestReviews.length > 0 ? `
                            <div class="reviews-list">
                                ${latestReviews.map(r => `
                                    <div class="review-item">
                                        <div class="review-header">
                                            ${r.avatar ? `<img src="${r.avatar}" alt="${r.author}" class="review-avatar">` : `<div class="review-avatar-initial">${r.author.charAt(0)}</div>`}
                                            <div>
                                                <strong>${r.author}</strong>
                                                <div class="review-stars">
                                                    ${'<i class="fas fa-star"></i>'.repeat(r.stars)}${'<i class="far fa-star"></i>'.repeat(5 - r.stars)}
                                                </div>
                                            </div>
                                            <span class="review-date">${r.date}</span>
                                        </div>
                                        <p class="review-comment-text">"${r.comment}"</p>
                                    </div>
                                `).join('')}
                            </div>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
    }

    toggleReviewForm(productId) {
        const wrapper = document.getElementById(`review-form-${productId}`);
        if (wrapper) {
            wrapper.classList.toggle('hidden');
            if (!wrapper.classList.contains('hidden')) {
                wrapper.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
        }
    }

    refreshProductCard(productId, allProducts, productModel) {
        const card = document.querySelector(`.product-card[data-id="${productId}"]`);
        if (!card) return;
        const product = allProducts.find(p => p.id === parseInt(productId));
        if (!product) return;
        const newCardHTML = this._renderProductCard(product, productModel);
        card.outerHTML = newCardHTML;
    }
}
