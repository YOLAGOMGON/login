/**
 * Módulo de login
 * Maneja la interfaz y eventos del formulario de login
 */

document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const fullNameInput = document.getElementById('fullName');
    const roleSelect = document.getElementById('role');
    const togglePasswordBtn = document.getElementById('togglePassword');
    const eyeIcon = document.getElementById('eyeIcon');
    const errorMessage = document.getElementById('errorMessage');
    const errorText = document.getElementById('errorText');
    const submitBtn = document.getElementById('submitBtn');
    const submitText = document.getElementById('submitText');
    const loadingSpinner = document.getElementById('loadingSpinner');
    const registerLink = document.getElementById('registerLink');
    const formSubtitle = document.getElementById('formSubtitle');
    const formPrompt = document.getElementById('formPrompt');
    const fullNameField = fullNameInput ? fullNameInput.closest('.form-field') : null;
    const roleField = roleSelect ? roleSelect.closest('.form-field') : null;
    let isRegisterMode = false;

    // Verificar si ya hay una sesión activa
    if (window.auth && window.auth.isAuthenticated()) {
        const session = window.auth.getSession();
        window.auth.redirectByRole(session.role);
        return;
    }

    // Toggle para mostrar/ocultar contraseña
    if (togglePasswordBtn && passwordInput) {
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
    if (emailInput) {
        emailInput.addEventListener('input', function() {
            if (emailInput.validity.valid) {
                emailInput.classList.remove('is-invalid');
            }
        });
    }

    if (passwordInput) {
        passwordInput.addEventListener('input', function() {
            if (passwordInput.value.length > 0) {
                passwordInput.classList.remove('is-invalid');
            }
        });
    }

    if (fullNameInput) {
        fullNameInput.addEventListener('input', function() {
            if (fullNameInput.value.trim().length > 0) {
                fullNameInput.classList.remove('is-invalid');
            }
        });
    }

    if (roleSelect) {
        roleSelect.addEventListener('change', function() {
            if (roleSelect.value) {
                roleSelect.classList.remove('is-invalid');
            }
        });
    }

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
        const selectedRole = roleSelect ? roleSelect.value : null;

        try {
            let result;

            if (isRegisterMode) {
                const fullName = fullNameInput ? fullNameInput.value.trim() : '';
                result = await window.auth.register({
                    name: fullName,
                    email,
                    password,
                    role: selectedRole
                });
            } else {
                result = await window.auth.login(email, password);
            }

            if (result.success) {
                // Validar rol si se seleccionó uno (solo en login)
                if (!isRegisterMode && selectedRole && result.user.role !== selectedRole) {
                    showError(`Este usuario no tiene el rol de ${selectedRole}. Tu rol es: ${result.user.role}`);
                    setLoadingState(false);
                    return;
                }

                // Mostrar mensaje de éxito brevemente
                showSuccess(isRegisterMode ? 'Registro exitoso. Iniciando sesión...' : 'Iniciando sesión...');
                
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
        if (!emailInput || !emailInput.value.trim() || !emailInput.validity.valid) {
            if (emailInput) emailInput.classList.add('is-invalid');
            isValid = false;
        }

        // Validar contraseña
        const minPasswordLength = isRegisterMode ? 6 : 3;
        if (!passwordInput || !passwordInput.value || passwordInput.value.length < minPasswordLength) {
            if (passwordInput) passwordInput.classList.add('is-invalid');
            isValid = false;
        }

        // Validar nombre completo en registro
        if (isRegisterMode && fullNameInput) {
            if (!fullNameInput.value.trim()) {
                fullNameInput.classList.add('is-invalid');
                isValid = false;
            }
        }

        // Validar rol en registro
        if (isRegisterMode && roleSelect) {
            if (!roleSelect.value) {
                roleSelect.classList.add('is-invalid');
                isValid = false;
            }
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

    // Manejar link de registro
    if (registerLink) {
        registerLink.addEventListener('click', function(e) {
            e.preventDefault();
            setFormMode(!isRegisterMode);
        });
    }

    // Inicializar modo login por defecto
    setFormMode(false);

    // Permitir envío con Enter
    if (emailInput) {
        emailInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                if (passwordInput) {
                    passwordInput.focus();
                } else if (roleSelect) {
                    roleSelect.focus();
                }
            }
        });
    }

    if (passwordInput) {
        passwordInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                if (roleSelect) {
                    roleSelect.focus();
                } else {
                    loginForm.dispatchEvent(new Event('submit'));
                }
            }
        });
    }

    if (roleSelect) {
        roleSelect.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                loginForm.dispatchEvent(new Event('submit'));
            }
        });
    }

    /**
     * Cambia el formulario entre modo login y registro
     * @param {boolean} enableRegister - true para registro, false para login
     */
    function setFormMode(enableRegister) {
        isRegisterMode = enableRegister;

        if (fullNameField) {
            fullNameField.style.display = isRegisterMode ? 'block' : 'none';
        }

        if (fullNameInput) {
            fullNameInput.required = isRegisterMode;
            if (!isRegisterMode) {
                fullNameInput.value = '';
            }
        }

        if (roleField && roleSelect) {
            roleField.style.display = 'block';
            roleSelect.required = isRegisterMode;
            if (!isRegisterMode) {
                roleSelect.value = '';
            }
        }

        if (formSubtitle) {
            formSubtitle.textContent = isRegisterMode
                ? 'Crea tu cuenta'
                : 'Inicia sesión en tu cuenta';
        }

        if (formPrompt) {
            formPrompt.textContent = isRegisterMode
                ? '¿Ya tienes una cuenta? '
                : '¿No tienes una cuenta? ';
        }

        if (registerLink) {
            registerLink.textContent = isRegisterMode
                ? 'Iniciar sesión'
                : 'Regístrate';
        }

        if (submitText) {
            submitText.textContent = isRegisterMode
                ? 'Crear cuenta'
                : 'Iniciar sesión';
        }

        if (passwordInput) {
            passwordInput.setAttribute(
                'autocomplete',
                isRegisterMode ? 'new-password' : 'current-password'
            );
        }

        // Limpiar estados de validación
        [fullNameInput, emailInput, passwordInput, roleSelect].forEach((input) => {
            if (input) {
                input.classList.remove('is-invalid');
            }
        });

        hideError();
    }
});

