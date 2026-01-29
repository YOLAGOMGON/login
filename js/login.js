/**
 * Módulo de login
 * Maneja la interfaz y eventos del formulario de login
 */

document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const togglePasswordBtn = document.getElementById('togglePassword');
    const eyeIcon = document.getElementById('eyeIcon');
    const errorMessage = document.getElementById('errorMessage');
    const errorText = document.getElementById('errorText');
    const submitBtn = document.getElementById('submitBtn');
    const submitText = document.getElementById('submitText');
    const loadingSpinner = document.getElementById('loadingSpinner');
    const registerLink = document.getElementById('registerLink');

    // Verificar si ya hay una sesión activa
    if (window.auth && window.auth.isAuthenticated()) {
        const session = window.auth.getSession();
        window.auth.redirectByRole(session.role);
        return;
    }

    // Toggle para mostrar/ocultar contraseña
    if (togglePasswordBtn) {
        togglePasswordBtn.addEventListener('click', function() {
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            
            // Cambiar ícono
            if (type === 'password') {
                eyeIcon.classList.remove('bi-eye-slash');
                eyeIcon.classList.add('bi-eye');
            } else {
                eyeIcon.classList.remove('bi-eye');
                eyeIcon.classList.add('bi-eye-slash');
            }
        });
    }

    // Validación en tiempo real
    emailInput.addEventListener('input', function() {
        if (emailInput.validity.valid) {
            emailInput.classList.remove('is-invalid');
        }
    });

    passwordInput.addEventListener('input', function() {
        if (passwordInput.value.length > 0) {
            passwordInput.classList.remove('is-invalid');
        }
    });

    // Manejar envío del formulario
    loginForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Ocultar mensajes de error previos
        hideError();
        
        // Validar campos
        if (!validateForm()) {
            return;
        }

        // Deshabilitar botón y mostrar loading
        setLoadingState(true);

        const email = emailInput.value.trim();
        const password = passwordInput.value;

        try {
            const result = await window.auth.login(email, password);

            if (result.success) {
                // Mostrar mensaje de éxito brevemente
                showSuccess('Iniciando sesión...');
                
                // Redirigir según rol después de un breve delay
                setTimeout(() => {
                    window.auth.redirectByRole(result.user.role);
                }, 500);
            } else {
                // Mostrar error
                showError(result.message);
                setLoadingState(false);
            }
        } catch (error) {
            console.error('Error en login:', error);
            showError('Error inesperado. Por favor, intenta nuevamente.');
            setLoadingState(false);
        }
    });

    /**
     * Valida el formulario antes de enviar
     * @returns {boolean} - true si es válido, false si no
     */
    function validateForm() {
        let isValid = true;

        // Validar email
        if (!emailInput.value.trim() || !emailInput.validity.valid) {
            emailInput.classList.add('is-invalid');
            isValid = false;
        }

        // Validar contraseña
        if (!passwordInput.value || passwordInput.value.length < 3) {
            passwordInput.classList.add('is-invalid');
            isValid = false;
        }

        return isValid;
    }

    /**
     * Muestra un mensaje de error
     * @param {string} message - Mensaje de error a mostrar
     */
    function showError(message) {
        errorText.textContent = message;
        errorMessage.classList.remove('d-none');
        errorMessage.classList.add('alert-danger');
        errorMessage.classList.remove('alert-success');
        
        // Scroll al mensaje de error
        errorMessage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    /**
     * Muestra un mensaje de éxito
     * @param {string} message - Mensaje de éxito a mostrar
     */
    function showSuccess(message) {
        errorText.textContent = message;
        errorMessage.classList.remove('d-none');
        errorMessage.classList.add('alert-success');
        errorMessage.classList.remove('alert-danger');
    }

    /**
     * Oculta el mensaje de error
     */
    function hideError() {
        errorMessage.classList.add('d-none');
    }

    /**
     * Establece el estado de carga del botón
     * @param {boolean} isLoading - true para mostrar loading, false para ocultar
     */
    function setLoadingState(isLoading) {
        if (isLoading) {
            submitBtn.disabled = true;
            submitText.classList.add('d-none');
            loadingSpinner.classList.remove('d-none');
        } else {
            submitBtn.disabled = false;
            submitText.classList.remove('d-none');
            loadingSpinner.classList.add('d-none');
        }
    }

    // Manejar link de registro (por ahora solo muestra mensaje)
    if (registerLink) {
        registerLink.addEventListener('click', function(e) {
            e.preventDefault();
            showError('La funcionalidad de registro estará disponible próximamente.');
        });
    }

    // Permitir envío con Enter
    emailInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            passwordInput.focus();
        }
    });

    passwordInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            loginForm.dispatchEvent(new Event('submit'));
        }
    });
});

