export class StorageModel {
    constructor() {
        this.PRODUCT_KEY = 'cloth_store_products';
    }

    // Inicializa la base de datos local
    async initDatabase() {
        if (!localStorage.getItem(this.PRODUCT_KEY)) {
            console.log('Poblando base de datos local desde la API externa...');
            try {
                const response = await fetch('https://fakestoreapi.com/products');
                const products = await response.json();

                // Guardamos en el localStorage para independizarnos de la API
                localStorage.setItem(this.PRODUCT_KEY, JSON.stringify(products));
                return products;
            } catch (error) {
                console.error('Error cargando la API inicial:', error);
                return [];
            }
        }
        return JSON.parse(localStorage.getItem(this.PRODUCT_KEY));
    }

    // Retorna todos los productos actuales de la persistencia local
    getProducts() {
        return JSON.parse(localStorage.getItem(this.PRODUCT_KEY)) || [];
    }

    // Guarda el array modificado (para los flujos del CRUD del Admin)
    saveProducts(products) {
        localStorage.setItem(this.PRODUCT_KEY, JSON.stringify(products));
    }
}