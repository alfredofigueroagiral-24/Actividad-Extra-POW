# Cloth Store - E-Commerce Premium

Este proyecto es una aplicación web de E-Commerce (Tienda Virtual) de una sola página (SPA) y aplicación web progresiva (PWA) desarrollada bajo la arquitectura Modelo-Vista-Controlador (MVC). Fue diseñada y construida utilizando exclusivamente tecnologías nativas (Vanilla JavaScript, HTML5 y CSS3 puro) sin frameworks de terceros, enfocándose fuertemente en una experiencia de usuario (UX) premium y rendimiento moderno.

## 🚀 Características Principales

*   **Arquitectura MVC Estricta:** Separación clara entre modelos de datos, vistas renderizadas en el DOM y controladores que orquestan la lógica.
*   **Hidratación Inicial por API externa:** Se conecta una única vez a [FakeStoreAPI](https://fakestoreapi.com/) para popular la base de datos inicial, luego se independiza para operaciones locales.
*   **Persistencia de Datos Completa (Local/Session Storage):** El catálogo, las sesiones, el registro de usuarios, las órdenes de compra y las reseñas se mantienen guardados en el navegador.
*   **Soporte Offline Real (Service Workers):** Estrategia "Cache First" configurada en `sw.js`. Permite cargar toda la tienda y navegar por los productos sin conexión a internet.
*   **Cola de Compras Offline (Background Sync):** Si un cliente realiza una compra mientras está desconectado, esta se guarda en una "cola de espera". Al recuperar la conexión, el sistema sincroniza la compra automáticamente con el historial.
*   **Filtros Avanzados en Catálogo:** Búsqueda en tiempo real por texto, rango de precio (mín-máx), categorías y ordenamientos (alfabético, precio y calificación).
*   **Sistema de Reseñas:** Permite a los usuarios dejar calificaciones en estrellas (1 a 5) y comentarios persistentes en cada producto.
*   **Checkout / Pasarela de Pago Simulada:** Formulario de pago seguro simulado con validación estricta de tarjeta de crédito, CVV y fechas.
*   **Panel de Administración (Dashboard):** 
    *   Métricas en vivo (Ingresos, total de compras, usuarios registrados vs activos).
    *   Gráficas comparativas creadas con CSS y SVG para los productos más vendidos.
    *   Gestor de inventario (CRUD) para crear, editar o eliminar productos en tiempo real.
    *   Gestor de estado de ventas (Pendiente -> Enviado -> Entregado).
*   **Modo Claro / Oscuro:** Conmutador persistente que respeta y guarda la preferencia del usuario.

## 🛠️ Tecnologías Usadas
*   **HTML5**
*   **CSS3** (Uso avanzado de Variables, CSS Grid, Flexbox, animaciones y micro-interacciones sin frameworks).
*   **JavaScript (ES6+)** (Uso de Módulos `import/export`, Programación Orientada a Objetos, Promesas y DOM local).

---

## 🔐 Credenciales de Acceso

El sistema de autenticación viene precargado con dos cuentas para pruebas técnicas:

### Acceso Administrador (Con acceso al Dashboard y CRUD de productos)
*   **Correo / Usuario:** `admin@cloth.com`
*   **Contraseña:** `admin`

### Acceso Cliente (Flujo de compra normal)
*   **Correo / Usuario:** `cliente@cloth.com`
*   **Contraseña:** `user123`

*(Nota: Cualquier registro nuevo desde la página se guarda por defecto con rol de "Cliente").*

---

## ⚙️ Cómo ejecutar el proyecto (Instrucciones)

Dado que este proyecto utiliza **Módulos de JavaScript (ES6)** y un **Service Worker**, **no puede** ser abierto directamente haciendo doble clic en el archivo `index.html` debido a las restricciones de seguridad CORS de los navegadores.

Debe ejecutarse a través de un servidor local:

**Opción 1: Visual Studio Code (Recomendada)**
1. Abre la carpeta del proyecto en VS Code.
2. Instala la extensión **Live Server** (creada por Ritwick Dey).
3. Haz clic derecho sobre el archivo `index.html` y selecciona la opción `"Open with Live Server"`.

**Opción 2: Python (Desde Terminal / Consola)**
1. Abre tu terminal y navega hasta la carpeta del proyecto.
2. Ejecuta el siguiente comando (si usas Python 3):
   ```bash
   python -m http.server 5500
   ```
3. Abre tu navegador y dirígete a: `http://localhost:5500`

---
*Desarrollado para la materia de Programación Orientada a la Web.*
