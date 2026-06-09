/* ==========================================================================
   --- ARCHIVO CENTRAL / ENRUTADOR PRINCIPAL (js/app.js) ---
   ========================================================================== */

// 1. MODELOS
import { StorageModel } from './models/StorageModel.js';
import { UserModel } from './models/UserModel.js';

// 2. CONTROLADORES
import { AuthController } from './controllers/AuthController.js';
import { LandingController } from './controllers/LandingController.js';
import { CatalogController } from './controllers/CatalogController.js';
import { CartController } from './controllers/CartController.js';
import { AdminController } from './controllers/AdminController.js';
import { CheckoutController } from './controllers/CheckoutController.js';

class App {
    constructor() {
        this.storageModel = new StorageModel();
        this.userModel = new UserModel();

        this.authController = new AuthController(this.handleSessionChange.bind(this));

        // Orden crítico: Carrito primero
        this.cartController = new CartController();

        // Catálogo con referencia al carrito
        this.catalogController = new CatalogController(this.cartController);

        // Landing
        this.landingController = new LandingController(() => this.navigate('catalog'));

        // Admin
        this.adminController = new AdminController();

        // Checkout - recibe el carrito y el callback de navegación
        this.checkoutController = new CheckoutController(
            this.cartController,
            (dest) => this.navigate(dest || 'landing')
        );

        // Inyectar el callback de checkout en el carrito
        this.cartController.setCheckoutCallback(() => this.navigate('checkout'));

        this.init();
    }

    async init() {
        // 1. Inicializar base de datos local (descarga FakeStore API si es la primera vez)
        await this.storageModel.initDatabase();

        // 2. Registrar Service Worker para funcionamiento offline
        this.registerServiceWorker();

        // 3. Encender ecosistema global
        this.initConnectionListener();
        this.initThemeToggle();
        this.initNavigation();

        // 4. Validar sesión activa al recargar
        this.handleSessionChange(this.userModel.getCurrentUser());

        // 5. Cargar la Landing Page como vista inicial
        this.navigate('landing');
    }

    /**
     * Enrutador central — Cambia de vista en el #app
     */
    navigate(destination) {
        // Cerrar carrito si está abierto
        const cartSidebar = document.getElementById('cart-sidebar');
        if (cartSidebar && !cartSidebar.classList.contains('hidden')) {
            this.cartController.view.toggleCart();
        }

        switch (destination) {
            case 'landing':
                this.landingController.init();
                break;
            case 'catalog':
                this.catalogController.init();
                break;
            case 'checkout':
                this.checkoutController.init();
                break;
            case 'admin':
                this.adminController.init();
                break;
            case 'auth':
                this.authController.init();
                break;
        }
    }

    initNavigation() {
        document.getElementById('btn-auth')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.navigate('auth');
        });

        document.getElementById('btn-home')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.navigate('landing');
        });

        document.getElementById('btn-catalog')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.navigate('catalog');
        });

        document.getElementById('btn-admin')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.navigate('admin');
        });
    }

    /**
     * Administrador de estados de sesión
     */
    handleSessionChange(user) {
        const btnAdmin = document.getElementById('btn-admin');
        const authIcon = document.getElementById('btn-auth')?.querySelector('i');

        if (user) {
            if (authIcon) authIcon.className = 'fas fa-user-check';
            if (user.role === 'Administrador') {
                btnAdmin?.classList.remove('hidden');
            } else {
                btnAdmin?.classList.add('hidden');
            }
        } else {
            if (authIcon) authIcon.className = 'fas fa-user';
            btnAdmin?.classList.add('hidden');
        }
    }

    /**
     * Monitor de conexión en tiempo real
     */
    initConnectionListener() {
        const indicator = document.getElementById('connection-status');
        const statusText = document.getElementById('status-text');

        const updateStatus = () => {
            if (navigator.onLine) {
                indicator.className = 'status-indicator online';
                statusText.innerText = 'Online';
            } else {
                indicator.className = 'status-indicator offline';
                statusText.innerText = 'Offline';
            }
        };

        window.addEventListener('online', updateStatus);
        window.addEventListener('offline', updateStatus);
        updateStatus();
    }

    /**
     * Toggle tema Claro / Oscuro con persistencia
     */
    initThemeToggle() {
        const themeBtn = document.getElementById('theme-toggle');

        if (localStorage.getItem('theme') === 'dark') {
            document.body.classList.add('dark');
            if (themeBtn) themeBtn.innerHTML = '<i class="fas fa-sun"></i>';
        }

        themeBtn?.addEventListener('click', () => {
            document.body.classList.toggle('dark');
            const isDark = document.body.classList.contains('dark');
            localStorage.setItem('theme', isDark ? 'dark' : 'light');
            themeBtn.innerHTML = isDark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
        });
    }

    /**
     * Registrar Service Worker para modo offline y caché
     */
    registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('./sw.js')
                .then(reg => console.log('✅ Service Worker registrado:', reg.scope))
                .catch(err => console.error('❌ Error SW:', err));
        }
    }
}

// Arrancar de manera segura cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => new App());
