/**
 * Módulo de autenticación
 * Maneja la validación de usuarios, sesiones y redirección por roles
 */

const API_URL = 'http://localhost:3000';
const SESSION_KEY = 'currentUser';

/**
 * Valida las credenciales del usuario contra la API
 * @param {string} email - Correo electrónico del usuario
 * @param {string} password - Contraseña del usuario
 * @returns {Promise<Object|null>} - Usuario si las credenciales son válidas, null si no
 */
async function validateCredentials(email, password) {
    try {
        const response = await fetch(`${API_URL}/users?email=${encodeURIComponent(email)}`);
        
        if (!response.ok) {
            throw new Error('Error al conectar con el servidor');
        }

        const users = await response.json();
        
        if (!Array.isArray(users) || users.length === 0) {
            return null;
        }

        const user = users[0];
        
        // Validar contraseña
        if (user.password === password) {
            // No devolver la contraseña en el objeto de usuario
            const { password: _, ...userWithoutPassword } = user;
            return userWithoutPassword;
        }

        return null;
    } catch (error) {
        console.error('Error en validateCredentials:', error);
        throw new Error('Error al validar credenciales. Verifica que el servidor esté corriendo.');
    }
}

/**
 * Guarda la sesión del usuario en LocalStorage
 * @param {Object} user - Objeto usuario (sin contraseña)
 */
function saveSession(user) {
    const sessionData = {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        loginTime: new Date().toISOString()
    };
    
    localStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));
}

/**
 * Obtiene la sesión actual del usuario
 * @returns {Object|null} - Datos de la sesión o null si no hay sesión
 */
function getSession() {
    const sessionData = localStorage.getItem(SESSION_KEY);
    
    if (!sessionData) {
        return null;
    }

    try {
        return JSON.parse(sessionData);
    } catch (error) {
        console.error('Error al parsear sesión:', error);
        return null;
    }
}

/**
 * Elimina la sesión actual del usuario
 */
function clearSession() {
    localStorage.removeItem(SESSION_KEY);
}

/**
 * Verifica si hay una sesión activa
 * @returns {boolean} - true si hay sesión activa, false si no
 */
function isAuthenticated() {
    return getSession() !== null;
}

/**
 * Obtiene el rol del usuario actual
 * @returns {string|null} - Rol del usuario o null si no hay sesión
 */
function getUserRole() {
    const session = getSession();
    return session ? session.role : null;
}

/**
 * Redirige al usuario según su rol
 * @param {string} role - Rol del usuario ('admin' o 'user')
 */
function redirectByRole(role) {
    if (role === 'admin') {
        window.location.href = 'admin/dashboard.html';
    } else if (role === 'user') {
        window.location.href = 'user/menu.html';
    } else {
        // Si no hay rol válido, redirigir al login
        window.location.href = 'index.html';
    }
}

/**
 * Protege una ruta verificando autenticación y rol
 * @param {string} requiredRole - Rol requerido ('admin' o 'user'), null para cualquier usuario autenticado
 * @param {string} redirectPath - Ruta a la que redirigir si no cumple los requisitos
 */
function protectRoute(requiredRole = null, redirectPath = 'index.html') {
    const session = getSession();
    
    if (!session) {
        window.location.href = redirectPath;
        return false;
    }

    if (requiredRole && session.role !== requiredRole) {
        // Si el usuario tiene un rol diferente al requerido, redirigir según su rol
        redirectByRole(session.role);
        return false;
    }

    return true;
}

/**
 * Inicia sesión con email y contraseña
 * @param {string} email - Correo electrónico
 * @param {string} password - Contraseña
 * @returns {Promise<Object>} - Objeto con success (boolean) y message (string) o user (Object)
 */
async function login(email, password) {
    try {
        const user = await validateCredentials(email, password);
        
        if (!user) {
            return {
                success: false,
                message: 'Credenciales inválidas. Verifica tu correo y contraseña.'
            };
        }

        saveSession(user);
        
        return {
            success: true,
            user: user,
            message: 'Inicio de sesión exitoso'
        };
    } catch (error) {
        return {
            success: false,
            message: error.message || 'Error al iniciar sesión. Intenta nuevamente.'
        };
    }
}

/**
 * Registra un nuevo usuario y crea sesión
 * @param {Object} userData - Datos del usuario
 * @param {string} userData.name
 * @param {string} userData.email
 * @param {string} userData.password
 * @param {string} userData.role
 * @returns {Promise<Object>} - Objeto con success (boolean) y message (string) o user (Object)
 */
async function register(userData) {
    const { name, email, password, role } = userData;
    const normalizedRole = role || 'user';

    try {
        const existingResponse = await fetch(`${API_URL}/users?email=${encodeURIComponent(email)}`);

        if (!existingResponse.ok) {
            throw new Error('Error al conectar con el servidor');
        }

        const existingUsers = await existingResponse.json();

        if (Array.isArray(existingUsers) && existingUsers.length > 0) {
            return {
                success: false,
                message: 'Ya existe una cuenta con ese correo electrónico.'
            };
        }

        const createResponse = await fetch(`${API_URL}/users`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                name,
                email,
                password,
                role: normalizedRole
            })
        });

        if (!createResponse.ok) {
            throw new Error('No se pudo crear el usuario.');
        }

        const createdUser = await createResponse.json();
        const { password: _, ...userWithoutPassword } = createdUser;

        saveSession(userWithoutPassword);

        return {
            success: true,
            user: userWithoutPassword,
            message: 'Registro exitoso'
        };
    } catch (error) {
        return {
            success: false,
            message: error.message || 'Error al registrar usuario. Intenta nuevamente.'
        };
    }
}

/**
 * Cierra la sesión del usuario actual
 * @param {string} [redirectPath] - Ruta opcional para redirigir después del logout
 */
function logout(redirectPath) {
    clearSession();
    if (redirectPath) {
        window.location.href = redirectPath;
        return;
    }

    const baseUrl = window.location.origin || '';
    window.location.href = `${baseUrl}/index.html`;
}

// Exportar funciones para uso global
window.auth = {
    login,
    register,
    logout,
    getSession,
    isAuthenticated,
    getUserRole,
    redirectByRole,
    protectRoute,
    clearSession
};

