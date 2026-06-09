import { StorageModel } from '../models/StorageModel.js';
import { ProductModel } from '../models/ProductModel.js';
import { CatalogView } from '../views/CatalogView.js';

export class CatalogController {
    constructor(cartController) {
        this.cartController = cartController;
        this.storageModel = new StorageModel();
        this.productModel = new ProductModel();
        this.view = new CatalogView();
        this.allProducts = [];
    }

    init() {
        this.allProducts = this.storageModel.getProducts();

        const categories = [...new Set(this.allProducts.map(p => p.category))];

        this.view.renderBase(categories);
        this.view.renderProducts(this.allProducts);

        this.bindEvents();
    }

    bindEvents() {
        const searchInput = document.getElementById('search-input');
        const categorySelect = document.getElementById('category-select');
        const priceMin = document.getElementById('price-min');
        const priceMax = document.getElementById('price-max');
        const priceApply = document.getElementById('btn-apply-price');
        const sortSelect = document.getElementById('sort-select');

        const filterProducts = () => {
            const searchTerm = searchInput.value.toLowerCase().trim();
            const selectedCategory = categorySelect.value;
            const minVal = parseFloat(priceMin?.value) || 0;
            const maxVal = parseFloat(priceMax?.value) || Infinity;
            const sortBy = sortSelect?.value || 'default';

            let filtered = this.allProducts.filter(product => {
                const matchesSearch = product.title.toLowerCase().includes(searchTerm) ||
                                      product.category.toLowerCase().includes(searchTerm);
                const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
                const matchesPrice = product.price >= minVal && product.price <= maxVal;
                return matchesSearch && matchesCategory && matchesPrice;
            });

            // Ordenamiento
            if (sortBy === 'price-asc') filtered.sort((a, b) => a.price - b.price);
            if (sortBy === 'price-desc') filtered.sort((a, b) => b.price - a.price);
            if (sortBy === 'rating') filtered.sort((a, b) => (b.rating?.rate || 0) - (a.rating?.rate || 0));
            if (sortBy === 'name') filtered.sort((a, b) => a.title.localeCompare(b.title));

            this.view.renderProducts(filtered);
            this.bindProductCardEvents();
        };

        searchInput?.addEventListener('input', filterProducts);
        categorySelect?.addEventListener('change', filterProducts);
        sortSelect?.addEventListener('change', filterProducts);
        priceApply?.addEventListener('click', filterProducts);

        // Event delegation para el grid de productos
        this.bindProductCardEvents();
    }

    bindProductCardEvents() {
        const grid = document.getElementById('products-grid');
        if (!grid) return;

        // Quitar listeners previos para evitar duplicación
        const newGrid = grid.cloneNode(true);
        grid.parentNode.replaceChild(newGrid, grid);

        newGrid.addEventListener('click', (e) => {
            const addCartBtn = e.target.closest('.btn-add-cart');
            const reviewBtn = e.target.closest('.btn-review');
            const star = e.target.closest('.star-rating-input i');

            if (addCartBtn) {
                const productId = addCartBtn.getAttribute('data-id');
                this.addToCart(productId);
            }

            if (reviewBtn) {
                const productId = reviewBtn.getAttribute('data-id');
                this.view.toggleReviewForm(productId);
            }

            if (star) {
                const value = parseInt(star.getAttribute('data-value'));
                const container = star.closest('.star-rating-input');
                container.setAttribute('data-selected', value);
                container.querySelectorAll('i').forEach((s, idx) => {
                    s.className = idx < value ? 'fas fa-star active' : 'fas fa-star';
                });
            }
        });

        // Envio de reviews
        newGrid.addEventListener('submit', (e) => {
            if (e.target.matches('.review-form')) {
                e.preventDefault();
                const form = e.target;
                const productId = form.getAttribute('data-product-id');
                const starsContainer = form.querySelector('.star-rating-input');
                const stars = parseInt(starsContainer?.getAttribute('data-selected') || '0');
                const comment = form.querySelector('.review-comment')?.value.trim();

                if (stars === 0) {
                    alert('Por favor selecciona una calificación de 1 a 5 estrellas.');
                    return;
                }
                if (!comment || comment.length < 5) {
                    alert('Por favor escribe un comentario de al menos 5 caracteres.');
                    return;
                }

                const user = JSON.parse(sessionStorage.getItem('cloth_store_session'));
                const review = {
                    stars,
                    comment,
                    author: user?.name || 'Comprador Verificado',
                    avatar: user?.avatar || ''
                };

                this.productModel.addReview(productId, review);
                // Recargar el producto actualizado
                this.allProducts = this.storageModel.getProducts();
                this.view.refreshProductCard(productId, this.allProducts, this.productModel);
                this.bindProductCardEvents();
            }
        });
    }

    addToCart(productId) {
        const product = this.allProducts.find(p => p.id === parseInt(productId));
        if (product) {
            this.cartController.addProduct(product);
        }
    }
}