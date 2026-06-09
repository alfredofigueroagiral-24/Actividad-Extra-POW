export class UserModel {
    constructor() {
        this.USERS_KEY = 'cloth_store_users';
        this.SESSION_KEY = 'cloth_store_session';
        this.initDefaultUsers();
    }

    // Inicializa usuarios de prueba si el almacenamiento local está vacío
    initDefaultUsers() {
        if (!localStorage.getItem(this.USERS_KEY)) {
            const defaultUsers = [
                {
                    email: 'admin@cloth.com',
                    password: 'admin',
                    name: 'Administrador Principal',
                    role: 'Administrador',
                    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
                    address: 'Sede Principal UCAB, Caracas'
                },
                {
                    email: 'cliente@cloth.com',
                    password: 'user123',
                    name: 'Anamaría Delgado',
                    role: 'Cliente',
                    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
                    address: 'Av. Teherán, Montalbán, Caracas'
                }
            ];
            localStorage.setItem(this.USERS_KEY, JSON.stringify(defaultUsers));
        }
    }

    getUsers() {
        return JSON.parse(localStorage.getItem(this.USERS_KEY)) || [];
    }

    // Registro simulado que guarda datos persistentemente en el cliente
    register(name, email, password) {
        const users = this.getUsers();
        if (users.some(u => u.email === email)) {
            return { success: false, message: 'El correo electrónico ya está registrado.' };
        }

        const newUser = {
            name,
            email,
            password,
            role: 'Cliente', // Todo usuario registrado por defecto es cliente
            avatar: 'https://images.unsplash.com/photo-1586297135537-94bc9ba57b7a?auto=format&fit=crop&w=150&q=80',
            address: ''
        };

        users.push(newUser);
        localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
        return { success: true, message: 'Registro exitoso. ¡Ya puedes iniciar sesión!' };
    }

    // Simulación de sesión mediante SessionStorage (Requisito PDF)
    login(email, password) {
        const users = this.getUsers();
        const user = users.find(u => u.email === email && u.password === password);

        if (!user) {
            return { success: false, message: 'Credenciales inválidas.' };
        }

        sessionStorage.setItem(this.SESSION_KEY, JSON.stringify(user));
        return { success: true, user };
    }

    logout() {
        sessionStorage.removeItem(this.SESSION_KEY);
    }

    getCurrentUser() {
        return JSON.parse(sessionStorage.getItem(this.SESSION_KEY)) || null;
    }

    // Gestión y edición de los campos del perfil
    updateProfile(updatedData) {
        const currentUser = this.getCurrentUser();
        if (!currentUser) return { success: false, message: 'No hay sesión activa.' };

        const users = this.getUsers();
        const index = users.findIndex(u => u.email === currentUser.email);

        if (index !== -1) {
            users[index].name = updatedData.name;
            users[index].avatar = updatedData.avatar;
            users[index].address = updatedData.address;

            if (updatedData.password) {
                users[index].password = updatedData.password;
            }

            localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
            sessionStorage.setItem(this.SESSION_KEY, JSON.stringify(users[index]));
            return { success: true, user: users[index] };
        }
        return { success: false, message: 'Usuario no encontrado.' };
    }

    // Flujo para restablecer contraseña en caso de olvido
    recoverPassword(email, newPassword) {
        const users = this.getUsers();
        const index = users.findIndex(u => u.email === email);
        if (index !== -1) {
            users[index].password = newPassword;
            localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
            return { success: true, message: 'Contraseña restablecida con éxito.' };
        }
        return { success: false, message: 'El correo electrónico no se encuentra registrado.' };
    }
}
