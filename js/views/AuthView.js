export class AuthView {
    constructor() {
        this.appContainer = document.getElementById('app');
    }

    // Renderiza la caja contenedora de los flujos de inicio de sesión
    renderAuthForms() {
        this.appContainer.innerHTML = `
            <div class="auth-container">
                <div class="auth-box">
                    <div class="form-wrapper" id="login-wrapper">
                        <h2>Iniciar Sesión</h2>
                        <p class="auth-subtitle">Accede a tu cuenta premium en Cloth Store</p>
                        <form id="login-form">
                            <div class="form-group">
                                <label for="login-email">Correo Electrónico</label>
                                <input type="email" id="login-email" required placeholder="ejemplo@cloth.com">
                            </div>
                            <div class="form-group">
                                <label for="login-password">Contraseña</label>
                                <input type="password" id="login-password" required placeholder="••••••••">
                            </div>
                            <button type="submit" class="btn-primary">Entrar</button>
                        </form>
                        <p class="auth-switch">¿No tienes cuenta? <a href="#" id="to-register">Regístrate</a></p>
                        <p class="auth-switch"><a href="#" id="to-recover">¿Olvidaste tu contraseña?</a></p>
                    </div>

                    <div class="form-wrapper hidden" id="register-wrapper">
                        <h2>Crear Cuenta</h2>
                        <p class="auth-subtitle">Regístrate para guardar tus pedidos</p>
                        <form id="register-form">
                            <div class="form-group">
                                <label for="reg-name">Nombre Completo</label>
                                <input type="text" id="reg-name" required placeholder="Ingresa tu nombre">
                            </div>
                            <div class="form-group">
                                <label for="reg-email">Correo Electrónico</label>
                                <input type="email" id="reg-email" required placeholder="correo@ejemplo.com">
                            </div>
                            <div class="form-group">
                                <label for="reg-password">Contraseña</label>
                                <input type="password" id="reg-password" required minlength="4" placeholder="Mínimo 4 caracteres">
                            </div>
                            <button type="submit" class="btn-primary">Registrarse</button>
                        </form>
                        <p class="auth-switch">¿Ya tienes cuenta? <a href="#" id="to-login">Inicia sesión</a></p>
                    </div>

                    <div class="form-wrapper hidden" id="recover-wrapper">
                        <h2>Restablecer Cuenta</h2>
                        <p class="auth-subtitle">Ingresa tu correo para simular el cambio de clave</p>
                        <form id="recover-form">
                            <div class="form-group">
                                <label for="recover-email">Correo Electrónico</label>
                                <input type="email" id="recover-email" required placeholder="correo@ejemplo.com">
                            </div>
                            <div class="form-group">
                                <label for="recover-pass">Nueva Contraseña</label>
                                <input type="password" id="recover-pass" required placeholder="Nueva clave">
                            </div>
                            <button type="submit" class="btn-primary">Cambiar Contraseña</button>
                        </form>
                        <p class="auth-switch"><a href="#" id="recover-back">Volver al Login</a></p>
                    </div>
                </div>
            </div>
        `;
    }

    // Renderiza la vista de gestión de perfil cuando hay sesión activa
    renderProfile(user) {
        this.appContainer.innerHTML = `
            <div class="profile-container">
                <div class="profile-card">
                    <div class="profile-header">
                        <img src="${user.avatar || 'https://via.placeholder.com/150'}" alt="Avatar" class="profile-avatar">
                        <div class="profile-meta">
                            <h2>${user.name}</h2>
                            <span class="role-badge ${user.role.toLowerCase()}">${user.role}</span>
                            <p>${user.email}</p>
                        </div>
                    </div>
                    
                    <form id="profile-form">
                        <h3>Información de Perfil</h3>
                        <div class="form-group">
                            <label for="prof-name">Nombre Completo</label>
                            <input type="text" id="prof-name" value="${user.name}" required>
                        </div>
                        <div class="form-group">
                            <label for="prof-avatar">URL del Avatar (Imagen)</label>
                            <input type="url" id="prof-avatar" value="${user.avatar || ''}">
                        </div>
                        <div class="form-group">
                            <label for="prof-address">Dirección de Envío</label>
                            <textarea id="prof-address" rows="2" placeholder="Tu dirección de entrega">${user.address || ''}</textarea>
                        </div>
                        <div class="form-group">
                            <label for="prof-password">Nueva Contraseña (Dejar vacío si no deseas cambiarla)</label>
                            <input type="password" id="prof-password" placeholder="••••••••">
                        </div>
                        <div class="profile-buttons">
                            <button type="submit" class="btn-primary">Guardar Cambios</button>
                            <button type="button" id="btn-logout" class="btn-secondary">Cerrar Sesión</button>
                        </div>
                    </form>
                </div>
            </div>
        `;
    }

    // Función de ayuda para alternar sub-vistas fluidamente
    switchAuthTab(wrapperId) {
        document.getElementById('login-wrapper').classList.add('hidden');
        document.getElementById('register-wrapper').classList.add('hidden');
        document.getElementById('recover-wrapper').classList.add('hidden');
        document.getElementById(wrapperId).classList.remove('hidden');
    }

    showAlert(msg) {
        alert(msg); // Práctico para la cátedra, puedes cambiarlo por un toast CSS adelante
    }
}