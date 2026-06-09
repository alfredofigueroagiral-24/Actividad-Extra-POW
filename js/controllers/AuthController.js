import { UserModel } from '../models/UserModel.js';
import { AuthView } from '../views/AuthView.js';

export class AuthController {
    constructor(onSessionUpdate) {
        this.model = new UserModel();
        this.view = new AuthView();
        this.onSessionUpdate = onSessionUpdate; // Callback que avisa a app.js del cambio de usuario
    }

    init() {
        const currentUser = this.model.getCurrentUser();
        if (currentUser) {
            this.showProfile(currentUser);
        } else {
            this.showAuthForms();
        }
    }

    showAuthForms() {
        this.view.renderAuthForms();
        this.bindAuthEvents();
    }

    showProfile(user) {
        this.view.renderProfile(user);
        this.bindProfileEvents();
    }

    bindAuthEvents() {
        // Enrutamiento interno de pestañas
        document.getElementById('to-register')?.addEventListener('click', (e) => { e.preventDefault(); this.view.switchAuthTab('register-wrapper'); });
        document.getElementById('to-login')?.addEventListener('click', (e) => { e.preventDefault(); this.view.switchAuthTab('login-wrapper'); });
        document.getElementById('to-recover')?.addEventListener('click', (e) => { e.preventDefault(); this.view.switchAuthTab('recover-wrapper'); });
        document.getElementById('recover-back')?.addEventListener('click', (e) => { e.preventDefault(); this.view.switchAuthTab('login-wrapper'); });

        // Submit de Login
        document.getElementById('login-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('login-email').value;
            const pass = document.getElementById('login-password').value;

            const res = this.model.login(email, pass);
            if (res.success) {
                this.view.showAlert(`¡Ingreso correcto! Bienvenido ${res.user.name}`);
                this.onSessionUpdate(res.user);
                this.showProfile(res.user);
            } else {
                this.view.showAlert(res.message);
            }
        });

        // Submit de Registro
        document.getElementById('register-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('reg-name').value;
            const email = document.getElementById('reg-email').value;
            const pass = document.getElementById('reg-password').value;

            const res = this.model.register(name, email, pass);
            this.view.showAlert(res.message);
            if (res.success) this.view.switchAuthTab('login-wrapper');
        });

        // Submit de Recuperación de contraseña
        document.getElementById('recover-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('recover-email').value;
            const newPass = document.getElementById('recover-pass').value;

            const res = this.model.recoverPassword(email, newPass);
            this.view.showAlert(res.message);
            if (res.success) this.view.switchAuthTab('login-wrapper');
        });
    }

    bindProfileEvents() {
        // Guardar cambios del perfil
        document.getElementById('profile-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const updatedData = {
                name: document.getElementById('prof-name').value,
                avatar: document.getElementById('prof-avatar').value,
                address: document.getElementById('prof-address').value,
                password: document.getElementById('prof-password').value || null
            };

            const res = this.model.updateProfile(updatedData);
            if (res.success) {
                this.view.showAlert('Perfil actualizado correctamente.');
                this.onSessionUpdate(res.user);
                this.showProfile(res.user);
            } else {
                this.view.showAlert(res.message);
            }
        });

        // Evento Logout
        document.getElementById('btn-logout')?.addEventListener('click', () => {
            this.model.logout();
            this.onSessionUpdate(null);
            this.showAuthForms();
        });
    }
}
