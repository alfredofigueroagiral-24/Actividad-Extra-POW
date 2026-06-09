/* ==========================================================================
   --- MODELO DE PRODUCTOS (js/models/ProductModel.js) ---
   Maneja el CRUD completo del inventario y el historial de ventas/órdenes
   ========================================================================== */

export class ProductModel {
    constructor() {
        this.PRODUCT_KEY = 'cloth_store_products';
        this.ORDERS_KEY = 'cloth_store_orders';
        this.REVIEWS_KEY = 'cloth_store_reviews';
    }

    // =========================================================
    // CRUD DE PRODUCTOS
    // =========================================================

    getProducts() {
        return JSON.parse(localStorage.getItem(this.PRODUCT_KEY)) || [];
    }

    saveProducts(products) {
        localStorage.setItem(this.PRODUCT_KEY, JSON.stringify(products));
    }

    getProductById(id) {
        return this.getProducts().find(p => p.id === parseInt(id)) || null;
    }

    createProduct(productData) {
        const products = this.getProducts();
        const newProduct = {
            id: Date.now(),
            title: productData.title,
            price: parseFloat(productData.price),
            description: productData.description || '',
            category: productData.category || 'general',
            image: productData.image || 'https://via.placeholder.com/300',
            rating: { rate: parseFloat(productData.rating) || 4.0, count: 0 },
            stock: parseInt(productData.stock) || 10
        };
        products.push(newProduct);
        this.saveProducts(products);
        return newProduct;
    }

    updateProduct(id, updatedData) {
        const products = this.getProducts();
        const index = products.findIndex(p => p.id === parseInt(id));
        if (index !== -1) {
            products[index] = {
                ...products[index],
                title: updatedData.title,
                price: parseFloat(updatedData.price),
                description: updatedData.description || products[index].description,
                category: updatedData.category,
                image: updatedData.image || products[index].image,
                rating: { ...products[index].rating, rate: parseFloat(updatedData.rating) || products[index].rating?.rate },
                stock: parseInt(updatedData.stock) || products[index].stock || 10
            };
            this.saveProducts(products);
            return products[index];
        }
        return null;
    }

    deleteProduct(id) {
        const products = this.getProducts().filter(p => p.id !== parseInt(id));
        this.saveProducts(products);
    }

    // =========================================================
    // GESTIÓN DE ÓRDENES / VENTAS
    // =========================================================

    getOrders() {
        return JSON.parse(localStorage.getItem(this.ORDERS_KEY)) || [];
    }

    saveOrder(order) {
        const orders = this.getOrders();
        const newOrder = {
            ...order,
            status: order.status || 'Pendiente',
            date: order.date || new Date().toLocaleString('es-VE')
        };
        orders.push(newOrder);
        localStorage.setItem(this.ORDERS_KEY, JSON.stringify(orders));
        return newOrder;
    }

    updateOrderStatus(orderId, newStatus) {
        const orders = this.getOrders();
        const index = orders.findIndex(o => o.id === orderId);
        if (index !== -1) {
            orders[index].status = newStatus;
            localStorage.setItem(this.ORDERS_KEY, JSON.stringify(orders));
            return orders[index];
        }
        return null;
    }

    // =========================================================
    // RESEÑAS Y CALIFICACIONES
    // =========================================================

    getReviews(productId) {
        const all = JSON.parse(localStorage.getItem(this.REVIEWS_KEY)) || {};
        return all[productId] || [];
    }

    addReview(productId, review) {
        const all = JSON.parse(localStorage.getItem(this.REVIEWS_KEY)) || {};
        if (!all[productId]) all[productId] = [];
        const newReview = {
            id: Date.now(),
            ...review,
            date: new Date().toLocaleDateString('es-VE')
        };
        all[productId].push(newReview);
        localStorage.setItem(this.REVIEWS_KEY, JSON.stringify(all));

        // Actualizar el rating del producto
        const reviews = all[productId];
        const avgRating = reviews.reduce((sum, r) => sum + r.stars, 0) / reviews.length;
        const products = this.getProducts();
        const pIdx = products.findIndex(p => p.id === parseInt(productId));
        if (pIdx !== -1) {
            products[pIdx].rating = { rate: parseFloat(avgRating.toFixed(1)), count: reviews.length };
            this.saveProducts(products);
        }
        return newReview;
    }

    // =========================================================
    // ESTADÍSTICAS PARA EL DASHBOARD DE ADMIN
    // =========================================================

    getStats() {
        const orders = this.getOrders();
        const users = JSON.parse(localStorage.getItem('cloth_store_users')) || [];
        const session = JSON.parse(sessionStorage.getItem('cloth_store_session'));

        // Total de ingresos
        const totalRevenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);

        // Contador de ventas por producto
        const productSales = {};
        orders.forEach(order => {
            (order.items || []).forEach(item => {
                if (!productSales[item.title]) productSales[item.title] = 0;
                productSales[item.title] += item.quantity;
            });
        });

        // Top 3 más vendidos
        const top3 = Object.entries(productSales)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .map(([title, qty]) => ({ title: title.substring(0, 30) + '...', qty }));

        return {
            totalRevenue,
            totalOrders: orders.length,
            totalUsers: users.length,
            activeUsers: session ? 1 : 0,
            top3Products: top3,
            orders
        };
    }
}
