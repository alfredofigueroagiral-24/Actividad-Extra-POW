/* ==========================================================================
   --- VISTA DEL PANEL DE ADMINISTRACIÓN (js/views/AdminView.js) ---
   Renderiza el CRUD de inventario, ventas y dashboard de métricas
   ========================================================================== */

export class AdminView {
    constructor() {
        this.appContainer = document.getElementById('app');
    }

    // Renderiza la estructura base del panel con pestañas
    renderBase(activeTab = 'dashboard') {
        this.appContainer.innerHTML = `
            <div class="admin-panel">
                <div class="admin-sidebar">
                    <h2 class="admin-logo">Admin Panel</h2>
                    <nav class="admin-nav">
                        <a href="#" class="admin-nav-link ${activeTab === 'dashboard' ? 'active' : ''}" data-tab="dashboard">
                            <i class="fas fa-chart-line"></i> Dashboard
                        </a>
                        <a href="#" class="admin-nav-link ${activeTab === 'products' ? 'active' : ''}" data-tab="products">
                            <i class="fas fa-boxes"></i> Inventario
                        </a>
                        <a href="#" class="admin-nav-link ${activeTab === 'orders' ? 'active' : ''}" data-tab="orders">
                            <i class="fas fa-receipt"></i> Ventas
                        </a>
                    </nav>
                </div>
                <div class="admin-content" id="admin-content">
                    <div class="admin-loading">
                        <i class="fas fa-spinner fa-spin"></i>
                        <p>Cargando...</p>
                    </div>
                </div>
            </div>
        `;
    }

    // --- TAB 1: DASHBOARD ---
    renderDashboard(stats) {
        const content = document.getElementById('admin-content');

        // ---- Top 3 productos: barras con colores y porcentajes ----
        const barColors = ['#6c63ff', '#ff6584', '#43c6ac'];
        const medals = ['🥇', '🥈', '🥉'];
        const maxQty = stats.top3Products[0]?.qty || 1;

        const top3Bars = stats.top3Products.length > 0
            ? stats.top3Products.map((p, i) => {
                const pct = Math.round((p.qty / maxQty) * 100);
                return `
                    <div class="bar-item">
                        <div class="bar-label-row">
                            <span class="bar-medal">${medals[i]}</span>
                            <span class="bar-title" title="${p.title}">${p.title}</span>
                            <span class="bar-qty-badge" style="background:${barColors[i]}20;color:${barColors[i]}">${p.qty} uds.</span>
                        </div>
                        <div class="bar-row">
                            <div class="bar-track">
                                <div class="bar-fill" data-pct="${pct}" style="width:0%;background:${barColors[i]}"></div>
                            </div>
                            <span class="bar-pct">${pct}%</span>
                        </div>
                    </div>
                `;
            }).join('')
            : `<div class="empty-stat-box">
                <i class="fas fa-chart-bar"></i>
                <p>Aún no hay ventas registradas.<br><small>Las métricas aparecerán aquí cuando se procesen compras.</small></p>
               </div>`;

        // ---- Contador usuarios: registrados vs activos ----
        const totalUsers  = stats.totalUsers;
        const activeUsers = stats.activeUsers;
        const inactiveUsers = Math.max(0, totalUsers - activeUsers);
        const activePct  = totalUsers > 0 ? Math.round((activeUsers / totalUsers) * 100) : 0;
        // SVG donut sencillo puro CSS (sin canvas)
        const radius = 52, circ = Math.round(2 * Math.PI * radius);
        const activeDash  = Math.round((activePct / 100) * circ);
        const inactiveDash = circ - activeDash;

        // ---- Últimas órdenes ----
        const recentOrders = stats.orders.length > 0
            ? stats.orders.slice(-5).reverse().map(o => `
                <div class="order-mini">
                    <div>
                        <strong>#${o.id.toString().slice(-5)}</strong>
                        <span class="order-mini-date">${o.date}</span>
                    </div>
                    <div style="display:flex;align-items:center;gap:8px;">
                        <span class="status-badge status-${(o.status || 'pendiente').toLowerCase().replace(' ','-')}">${o.status || 'Pendiente'}</span>
                        <strong>$${(o.total || 0).toFixed(2)}</strong>
                    </div>
                </div>`).join('')
            : '<p class="empty-stat">Sin órdenes aún.</p>';

        content.innerHTML = `
            <div class="dashboard-header-row">
                <h2 class="dashboard-title"><i class="fas fa-chart-line"></i> Dashboard</h2>
                <span class="dashboard-date">${new Date().toLocaleDateString('es-VE', {weekday:'long', year:'numeric', month:'long', day:'numeric'})}</span>
            </div>

            <!-- KPI CARDS -->
            <div class="kpi-grid">
                <div class="kpi-card kpi-revenue">
                    <div class="kpi-top">
                        <div class="kpi-icon-wrap"><i class="fas fa-dollar-sign"></i></div>
                        <div class="kpi-trend up"><i class="fas fa-arrow-up"></i> Ingresos</div>
                    </div>
                    <div class="kpi-value">$${stats.totalRevenue.toFixed(2)}</div>
                    <div class="kpi-label">${stats.totalOrders} orden${stats.totalOrders !== 1 ? 'es' : ''} procesada${stats.totalOrders !== 1 ? 's' : ''}</div>
                    <div class="kpi-sparkline">
                        ${[30,55,40,70,60,85,stats.totalOrders > 0 ? 100 : 0].map(h => `<div class="spark-bar" style="height:${h}%"></div>`).join('')}
                    </div>
                </div>

                <div class="kpi-card kpi-orders">
                    <div class="kpi-top">
                        <div class="kpi-icon-wrap"><i class="fas fa-shopping-bag"></i></div>
                        <div class="kpi-trend neutral"><i class="fas fa-receipt"></i> Pedidos</div>
                    </div>
                    <div class="kpi-value">${stats.totalOrders}</div>
                    <div class="kpi-label">en el historial total</div>
                    <div class="kpi-status-breakdown">
                        <div class="status-mini pendiente">
                            <span class="dot"></span> Pendientes: <strong>${stats.orders.filter(o => o.status === 'Pendiente').length}</strong>
                        </div>
                        <div class="status-mini enviado">
                            <span class="dot"></span> Enviados: <strong>${stats.orders.filter(o => o.status === 'Enviado').length}</strong>
                        </div>
                        <div class="status-mini entregado">
                            <span class="dot"></span> Entregados: <strong>${stats.orders.filter(o => o.status === 'Entregado').length}</strong>
                        </div>
                    </div>
                </div>

                <div class="kpi-card kpi-users">
                    <div class="kpi-top">
                        <div class="kpi-icon-wrap"><i class="fas fa-users"></i></div>
                        <div class="kpi-trend ${activeUsers > 0 ? 'up' : 'neutral'}"><i class="fas fa-circle"></i> Usuarios</div>
                    </div>
                    <div class="kpi-value">${totalUsers}</div>
                    <div class="kpi-label">registrados en la plataforma</div>
                    <div class="users-donut-row">
                        <svg class="donut-svg" viewBox="0 0 120 120" width="90" height="90">
                            <circle cx="60" cy="60" r="${radius}" fill="none" stroke="var(--border-color)" stroke-width="12"/>
                            <circle cx="60" cy="60" r="${radius}" fill="none"
                                stroke="#6c63ff" stroke-width="12"
                                stroke-dasharray="${activeDash} ${inactiveDash}"
                                stroke-dashoffset="${Math.round(circ * 0.25)}"
                                stroke-linecap="round"
                                class="donut-active-arc"/>
                            <text x="60" y="55" text-anchor="middle" class="donut-pct-text">${activePct}%</text>
                            <text x="60" y="70" text-anchor="middle" class="donut-sub-text">activos</text>
                        </svg>
                        <div class="donut-legend">
                            <div class="legend-item"><span class="legend-dot active"></span><span>Activos: <strong>${activeUsers}</strong></span></div>
                            <div class="legend-item"><span class="legend-dot inactive"></span><span>Inactivos: <strong>${inactiveUsers}</strong></span></div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- FILA INFERIOR: Gráfico Top 3 + Últimas órdenes -->
            <div class="dashboard-bottom-grid">
                <div class="dash-card">
                    <div class="dash-card-header">
                        <h3><i class="fas fa-fire"></i> Top 3 Productos Más Vendidos</h3>
                        <span class="dash-badge">Esta semana</span>
                    </div>
                    <div class="bar-chart-v2">
                        ${top3Bars}
                    </div>
                </div>

                <div class="dash-card">
                    <div class="dash-card-header">
                        <h3><i class="fas fa-clock"></i> Actividad Reciente</h3>
                        <span class="dash-badge">${stats.orders.length} total</span>
                    </div>
                    <div class="recent-orders-list">
                        ${recentOrders}
                    </div>
                </div>
            </div>
        `;

        // Animar barras con delay
        setTimeout(() => {
            document.querySelectorAll('.bar-fill').forEach(bar => {
                bar.style.transition = 'width 0.8s ease';
            });
        }, 100);
    }

    // --- TAB 2: INVENTARIO (CRUD) ---
    renderProducts(products) {
        const content = document.getElementById('admin-content');
        content.innerHTML = `
            <div class="admin-section-header">
                <h2><i class="fas fa-boxes"></i> Gestión de Inventario</h2>
                <button id="btn-new-product" class="btn-admin-action">
                    <i class="fas fa-plus"></i> Nuevo Producto
                </button>
            </div>

            <div id="product-form-wrapper" class="hidden">
                ${this._renderProductForm()}
            </div>

            <div class="admin-table-wrapper">
                <table class="admin-table">
                    <thead>
                        <tr>
                            <th>Imagen</th>
                            <th>Nombre</th>
                            <th>Categoría</th>
                            <th>Precio</th>
                            <th>Rating</th>
                            <th>Stock</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody id="products-table-body">
                        ${products.map(p => `
                            <tr data-id="${p.id}">
                                <td><img src="${p.image}" alt="${p.title}" class="table-product-img"></td>
                                <td class="product-name-cell">${p.title.substring(0, 40)}${p.title.length > 40 ? '...' : ''}</td>
                                <td><span class="category-badge">${p.category}</span></td>
                                <td class="price-cell">$${parseFloat(p.price).toFixed(2)}</td>
                                <td>
                                    <span class="rating-cell">
                                        <i class="fas fa-star"></i> ${p.rating?.rate || '4.0'}
                                    </span>
                                </td>
                                <td>${p.stock || '–'}</td>
                                <td class="actions-cell">
                                    <button class="btn-edit" data-id="${p.id}" title="Editar">
                                        <i class="fas fa-edit"></i>
                                    </button>
                                    <button class="btn-delete" data-id="${p.id}" title="Eliminar">
                                        <i class="fas fa-trash"></i>
                                    </button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }

    _renderProductForm(product = null) {
        const isEdit = !!product;
        return `
            <div class="product-form-card">
                <div class="product-form-header">
                    <h3>${isEdit ? '<i class="fas fa-edit"></i> Editar Producto' : '<i class="fas fa-plus-circle"></i> Nuevo Producto'}</h3>
                    <button id="btn-close-form" class="btn-close-form"><i class="fas fa-times"></i></button>
                </div>
                <form id="product-form" data-id="${product?.id || ''}">
                    <div class="form-grid-2">
                        <div class="form-group">
                            <label>Nombre del Producto *</label>
                            <input type="text" id="prod-title" value="${product?.title || ''}" required placeholder="Ej. Camisa Oxford Azul">
                        </div>
                        <div class="form-group">
                            <label>Categoría *</label>
                            <input type="text" id="prod-category" value="${product?.category || ''}" required placeholder="Ej. men's clothing">
                        </div>
                        <div class="form-group">
                            <label>Precio (USD) *</label>
                            <input type="number" id="prod-price" value="${product?.price || ''}" step="0.01" min="0" required placeholder="0.00">
                        </div>
                        <div class="form-group">
                            <label>Calificación (1-5)</label>
                            <input type="number" id="prod-rating" value="${product?.rating?.rate || '4.0'}" step="0.1" min="1" max="5" placeholder="4.5">
                        </div>
                        <div class="form-group">
                            <label>Stock</label>
                            <input type="number" id="prod-stock" value="${product?.stock || '10'}" min="0" placeholder="10">
                        </div>
                        <div class="form-group">
                            <label>URL de Imagen</label>
                            <input type="url" id="prod-image" value="${product?.image || ''}" placeholder="https://...">
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Descripción</label>
                        <textarea id="prod-description" rows="3" placeholder="Descripción del producto...">${product?.description || ''}</textarea>
                    </div>
                    <div class="form-actions">
                        <button type="submit" class="btn-admin-action">
                            <i class="fas fa-save"></i> ${isEdit ? 'Actualizar' : 'Crear Producto'}
                        </button>
                    </div>
                </form>
            </div>
        `;
    }

    showEditForm(product) {
        const wrapper = document.getElementById('product-form-wrapper');
        wrapper.innerHTML = this._renderProductForm(product);
        wrapper.classList.remove('hidden');
        wrapper.scrollIntoView({ behavior: 'smooth' });
    }

    showCreateForm() {
        const wrapper = document.getElementById('product-form-wrapper');
        wrapper.innerHTML = this._renderProductForm();
        wrapper.classList.remove('hidden');
        wrapper.scrollIntoView({ behavior: 'smooth' });
    }

    hideForm() {
        const wrapper = document.getElementById('product-form-wrapper');
        if (wrapper) wrapper.classList.add('hidden');
    }

    // --- TAB 3: ÓRDENES / VENTAS ---
    renderOrders(orders) {
        const content = document.getElementById('admin-content');
        const statusOptions = ['Pendiente', 'Enviado', 'Entregado'];

        content.innerHTML = `
            <div class="admin-section-header">
                <h2><i class="fas fa-receipt"></i> Historial de Ventas</h2>
                <span class="orders-count">${orders.length} orden(es) en total</span>
            </div>

            ${orders.length === 0 ? `
                <div class="empty-admin">
                    <i class="fas fa-box-open"></i>
                    <p>No hay órdenes registradas aún.</p>
                </div>
            ` : `
                <div class="admin-table-wrapper">
                    <table class="admin-table">
                        <thead>
                            <tr>
                                <th>ID Orden</th>
                                <th>Fecha</th>
                                <th>Cliente</th>
                                <th>Productos</th>
                                <th>Total</th>
                                <th>Estado</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${orders.slice().reverse().map(order => `
                                <tr>
                                    <td><strong>#${order.id.toString().slice(-6)}</strong></td>
                                    <td>${order.date}</td>
                                    <td>${order.customerName || 'Cliente'}</td>
                                    <td>
                                        <span class="items-count">${(order.items || []).length} ítem(s)</span>
                                        <details class="order-items-detail">
                                            <summary>Ver detalle</summary>
                                            ${(order.items || []).map(i => `<small>• ${i.title?.substring(0, 30)} x${i.quantity}</small>`).join('<br>')}
                                        </details>
                                    </td>
                                    <td class="price-cell"><strong>$${(order.total || 0).toFixed(2)}</strong></td>
                                    <td>
                                        <select class="status-select" data-order-id="${order.id}">
                                            ${statusOptions.map(s => `
                                                <option value="${s}" ${order.status === s ? 'selected' : ''}>${s}</option>
                                            `).join('')}
                                        </select>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            `}
        `;
    }

    // Alerta toasr premium (en vez de alert nativo)
    showToast(message, type = 'success') {
        const existing = document.getElementById('admin-toast');
        if (existing) existing.remove();

        const toast = document.createElement('div');
        toast.id = 'admin-toast';
        toast.className = `admin-toast ${type}`;
        toast.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
            <span>${message}</span>
        `;
        document.body.appendChild(toast);

        setTimeout(() => toast.classList.add('show'), 10);
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    showConfirmDelete(productName, onConfirm) {
        const existing = document.getElementById('admin-modal');
        if (existing) existing.remove();

        const modal = document.createElement('div');
        modal.id = 'admin-modal';
        modal.className = 'admin-modal-overlay';
        modal.innerHTML = `
            <div class="admin-modal">
                <div class="modal-icon danger"><i class="fas fa-exclamation-triangle"></i></div>
                <h3>¿Eliminar producto?</h3>
                <p>Estás a punto de eliminar <strong>"${productName?.substring(0, 40)}..."</strong>. Esta acción no se puede deshacer.</p>
                <div class="modal-actions">
                    <button id="modal-cancel" class="btn-modal-cancel">Cancelar</button>
                    <button id="modal-confirm" class="btn-modal-confirm">Sí, eliminar</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        setTimeout(() => modal.classList.add('show'), 10);

        document.getElementById('modal-cancel').addEventListener('click', () => {
            modal.classList.remove('show');
            setTimeout(() => modal.remove(), 300);
        });
        document.getElementById('modal-confirm').addEventListener('click', () => {
            modal.classList.remove('show');
            setTimeout(() => modal.remove(), 300);
            onConfirm();
        });
    }
}
