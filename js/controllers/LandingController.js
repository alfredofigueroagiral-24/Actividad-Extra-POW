import { StorageModel } from '../models/StorageModel.js';
import { LandingView } from '../views/LandingView.js';

export class LandingController {
    /**
     * @param {Function} onNavigateToCatalog - Callback para redirigir al catálogo al pulsar el CTA
     */
    constructor(onNavigateToCatalog) {
        this.storageModel = new StorageModel();
        this.view = new LandingView();
        this.onNavigateToCatalog = onNavigateToCatalog;
    }

    init() {
        // 1. Obtener todos los productos almacenados en LocalStorage
        const allProducts = this.storageModel.getProducts();

        // 2. Filtrar o extraer los 4 productos top (Por ejemplo, los primeros 4 o los de mayor rating)
        // Tomaremos una muestra de 4 productos premium para la Landing Page
        const featured = allProducts.slice(0, 4);

        // 3. Ordenar a la vista pintar el HTML con estos productos dinámicos
        this.view.render(featured);

        // 4. Activar los escuchadores de eventos dentro de la Landing
        this.bindEvents();
    }

    bindEvents() {
        // Evento del botón CTA (Llamado a la acción) del Banner principal
        document.getElementById('hero-cta')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.onNavigateToCatalog(); // Llama al enrutador principal para cambiar de vista
        });

        // Evento para el formulario de Newsletter
        document.getElementById('newsletter-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const emailInput = document.getElementById('newsletter-email');
            alert(`¡Gracias por unirte! El correo electrónico ${emailInput.value} ha sido registrado en nuestra lista de novedades premium.`);
            emailInput.value = ''; // Limpiamos el campo
        });
    }
}