/* ==========================================================================
   --- CONTROLADOR DEL PANEL ADMIN (js/controllers/AdminController.js) ---
   Orquesta el CRUD de productos, ventas y el dashboard de métricas
   ========================================================================== */

import { ProductModel } from '../models/ProductModel.js';
import { AdminView } from '../views/AdminView.js';
import { UserModel } from '../models/UserModel.js';

export class AdminController {
    constructor() {
        this.model = new ProductModel();
        this.userModel = new UserModel();
        this.view = new AdminView();
        this.currentTab = 'dashboard';
    }

    init() {
        // Verificar acceso de administrador
        const user = this.userModel.getCurrentUser();
        if (!user || user.role !== 'Administrador') {
            alert('⛔ Acceso denegado. Solo los administradores pueden acceder a este módulo.');
            return;
        }

        this.view.renderBase('dashboard');
        this.bindTabEvents();
        this.loadDashboard();
    }

    bindTabEvents() {
        document.querySelectorAll('.admin-nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const tab = e.currentTarget.getAttribute('data-tab');
                this.switchTab(tab);

                // Actualizar estado visual del tab activo
                document.querySelectorAll('.admin-nav-link').forEach(l => l.classList.remove('active'));
                e.currentTarget.classList.add('active');
            });
        });
    }

    switchTab(tab) {
        this.currentTab = tab;
        switch (tab) {
            case 'dashboard': this.loadDashboard(); break;
            case 'products': this.loadProducts(); break;
            case 'orders': this.loadOrders(); break;
        }
    }

    // =========================================================
    // TAB 1: DASHBOARD
    // =========================================================

    loadDashboard() {
        const stats = this.model.getStats();
        this.view.renderDashboard(stats);
    }

    // =========================================================
    // TAB 2: INVENTARIO (CRUD)
    // =========================================================

    loadProducts() {
        const products = this.model.getProducts();
        this.view.renderProducts(products);
        this.bindProductEvents();
    }

    bindProductEvents() {
        // Botón: Nuevo Producto
        document.getElementById('btn-new-product')?.addEventListener('click', () => {
            this.view.showCreateForm();
            this.bindFormEvents();
        });

        // Event delegation: Tabla de productos
        document.getElementById('products-table-body')?.addEventListener('click', (e) => {
            const editBtn = e.target.closest('.btn-edit');
            const deleteBtn = e.target.closest('.btn-delete');

            if (editBtn) {
                const id = editBtn.getAttribute('data-id');
                const product = this.model.getProductById(id);
                if (product) {
                    this.view.showEditForm(product);
                    this.bindFormEvents();
                }
            }

            if (deleteBtn) {
                const id = deleteBtn.getAttribute('data-id');
                const product = this.model.getProductById(id);
                if (product) {
                    this.view.showConfirmDelete(product.title, () => {
                        this.model.deleteProduct(id);
                        this.view.showToast('Producto eliminado correctamente.', 'success');
                        this.loadProducts();
                    });
                }
            }
        });
    }

    bindFormEvents() {
        // Botón cerrar formulario
        document.getElementById('btn-close-form')?.addEventListener('click', () => {
            this.view.hideForm();
        });

        // Submit del formulario de producto
        document.getElementById('product-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = {
                title: document.getElementById('prod-title').value.trim(),
                category: document.getElementById('prod-category').value.trim(),
                price: document.getElementById('prod-price').value,
                rating: document.getElementById('prod-rating').value,
                stock: document.getElementById('prod-stock').value,
                image: document.getElementById('prod-image').value.trim(),
                description: document.getElementById('prod-description').value.trim()
            };

            const productId = document.getElementById('product-form').getAttribute('data-id');

            if (productId) {
                // ACTUALIZAR
                this.model.updateProduct(productId, formData);
                this.view.showToast('Producto actualizado exitosamente.', 'success');
            } else {
                // CREAR
                this.model.createProduct(formData);
                this.view.showToast('Nuevo producto creado exitosamente.', 'success');
            }

            this.view.hideForm();
            this.loadProducts();
        });
    }

    // =========================================================
    // TAB 3: VENTAS / ÓRDENES
    // =========================================================

    loadOrders() {
        const orders = this.model.getOrders();
        this.view.renderOrders(orders);
        this.bindOrderEvents();
    }

    bindOrderEvents() {
        document.querySelector('.admin-table-wrapper')?.addEventListener('change', (e) => {
            const select = e.target.closest('.status-select');
            if (select) {
                const orderId = parseInt(select.getAttribute('data-order-id'));
                const newStatus = select.value;
                this.model.updateOrderStatus(orderId, newStatus);
                this.view.showToast(`Estado actualizado a: ${newStatus}`, 'success');
            }
        });
    }
}
