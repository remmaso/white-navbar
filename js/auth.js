// Authentication JavaScript for UsefulHadzNexus Ltd

document.addEventListener('DOMContentLoaded', function() {
    // Initialize authentication functionality
    initRegistration();
    initLogin();
    initPasswordToggle();
    initPasswordStrength();
    initSocialAuth();
});

// Registration functionality
function initRegistration() {
    const registerForm = document.getElementById('registerForm');
    if (!registerForm) return;
    
    // User type change handler
    const userTypeSelect = document.getElementById('userType');
    const businessFields = document.getElementById('businessFields');
    
    userTypeSelect.addEventListener('change', function() {
        if (this.value === 'business') {
            businessFields.style.display = 'block';
        } else {
            businessFields.style.display = 'none';
        }
    });
    
    // Form submission
    registerForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        if (validateRegistrationForm()) {
            submitRegistration();
        }
    });
    
    // Real-time validation
    const inputs = registerForm.querySelectorAll('input[required], select[required]');
    inputs.forEach(input => {
        input.addEventListener('blur', function() {
            validateField(this);
        });
        
        input.addEventListener('input', function() {
            clearFieldError(this);
        });
    });
}

// Validate registration form
function validateRegistrationForm() {
    let isValid = true;
    
    // Clear all previous errors
    clearAllErrors();
    
    // Validate first name
    const firstName = document.getElementById('firstName');
    if (!firstName.value.trim()) {
        showFieldError(firstName, 'First name is required');
        isValid = false;
    } else if (firstName.value.trim().length < 2) {
        showFieldError(firstName, 'First name must be at least 2 characters');
        isValid = false;
    }
    
    // Validate last name
    const lastName = document.getElementById('lastName');
    if (!lastName.value.trim()) {
        showFieldError(lastName, 'Last name is required');
        isValid = false;
    } else if (lastName.value.trim().length < 2) {
        showFieldError(lastName, 'Last name must be at least 2 characters');
        isValid = false;
    }
    
    // Validate email
    const email = document.getElementById('email');
    if (!email.value.trim()) {
        showFieldError(email, 'Email address is required');
        isValid = false;
    } else if (!isValidEmail(email.value)) {
        showFieldError(email, 'Please enter a valid email address');
        isValid = false;
    } else if (emailExists(email.value)) {
        showFieldError(email, 'An account with this email already exists');
        isValid = false;
    }
    
    // Validate phone (optional but if provided, must be valid)
    const phone = document.getElementById('phone');
    if (phone.value && !isValidPhone(phone.value)) {
        showFieldError(phone, 'Please enter a valid phone number');
        isValid = false;
    }
    
    // Validate password
    const password = document.getElementById('password');
    if (!password.value) {
        showFieldError(password, 'Password is required');
        isValid = false;
    } else if (password.value.length < 8) {
        showFieldError(password, 'Password must be at least 8 characters long');
        isValid = false;
    } else if (!isStrongPassword(password.value)) {
        showFieldError(password, 'Password must contain uppercase, lowercase, number, and special character');
        isValid = false;
    }
    
    // Validate confirm password
    const confirmPassword = document.getElementById('confirmPassword');
    if (!confirmPassword.value) {
        showFieldError(confirmPassword, 'Please confirm your password');
        isValid = false;
    } else if (password.value !== confirmPassword.value) {
        showFieldError(confirmPassword, 'Passwords do not match');
        isValid = false;
    }
    
    // Validate user type
    const userType = document.getElementById('userType');
    if (!userType.value) {
        showFieldError(userType, 'Please select an account type');
        isValid = false;
    }
    
    // Validate business fields if business account
    if (userType.value === 'business') {
        const companyName = document.getElementById('companyName');
        if (!companyName.value.trim()) {
            showFieldError(companyName, 'Company name is required for business accounts');
            isValid = false;
        }
    }
    
    // Validate terms
    const terms = document.getElementById('terms');
    if (!terms.checked) {
        showFieldError(terms, 'You must agree to the Terms of Service and Privacy Policy');
        isValid = false;
    }
    
    return isValid;
}

// Submit registration
function submitRegistration() {
    const form = document.getElementById('registerForm');
    const submitBtn = form.querySelector('button[type="submit"]');
    const btnText = submitBtn.querySelector('.btn-text');
    const btnLoading = submitBtn.querySelector('.btn-loading');
    
    // Show loading state
    btnText.style.display = 'none';
    btnLoading.style.display = 'inline-flex';
    submitBtn.disabled = true;
    
    // Get form data
    const formData = new FormData(form);
    const userData = {
        id: generateUserId(),
        firstName: formData.get('firstName').trim(),
        lastName: formData.get('lastName').trim(),
        email: formData.get('email').toLowerCase().trim(),
        phone: formData.get('phone')?.trim() || null,
        password: hashPassword(formData.get('password')),
        userType: formData.get('userType'),
        companyName: formData.get('companyName')?.trim() || null,
        newsletter: formData.get('newsletter') === 'on',
        createdAt: new Date().toISOString(),
        lastLogin: null,
        isActive: true,
        services: [],
        preferences: {
            notifications: true,
            marketing: formData.get('newsletter') === 'on'
        }
    };
    
    // Simulate API call
    setTimeout(() => {
        try {
            // Store user data
            storeUserData(userData);
            
            // Send welcome email (simulated)
            sendWelcomeEmail(userData.email, userData.firstName);
            
            // Reset form
            form.reset();
            
            // Hide business fields
            document.getElementById('businessFields').style.display = 'none';
            
            // Show success message
            showNotification('Account created successfully! Redirecting to login...', 'success');
            
            // Redirect to login after 2 seconds
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 2000);
            
        } catch (error) {
            showNotification('An error occurred during registration. Please try again.', 'error');
        } finally {
            // Reset button state
            btnText.style.display = 'inline';
            btnLoading.style.display = 'none';
            submitBtn.disabled = false;
        }
    }, 2000);
}

// Login functionality
function initLogin() {
    const loginForm = document.getElementById('loginForm');
    if (!loginForm) return;
    
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        if (validateLoginForm()) {
            submitLogin();
        }
    });
    
    // Real-time validation
    const inputs = loginForm.querySelectorAll('input[required]');
    inputs.forEach(input => {
        input.addEventListener('blur', function() {
            validateLoginField(this);
        });
        
        input.addEventListener('input', function() {
            clearFieldError(this);
        });
    });
}

// Validate login form
function validateLoginForm() {
    let isValid = true;
    
    clearAllErrors();
    
    // Validate email
    const email = document.getElementById('email');
    if (!email.value.trim()) {
        showFieldError(email, 'Email address is required');
        isValid = false;
    } else if (!isValidEmail(email.value)) {
        showFieldError(email, 'Please enter a valid email address');
        isValid = false;
    }
    
    // Validate password
    const password = document.getElementById('password');
    if (!password.value) {
        showFieldError(password, 'Password is required');
        isValid = false;
    }
    
    return isValid;
}

// Submit login
function submitLogin() {
    const form = document.getElementById('loginForm');
    const submitBtn = form.querySelector('button[type="submit"]');
    const btnText = submitBtn.querySelector('.btn-text');
    const btnLoading = submitBtn.querySelector('.btn-loading');
    
    // Show loading state
    btnText.style.display = 'none';
    btnLoading.style.display = 'inline-flex';
    submitBtn.disabled = true;
    
    const email = document.getElementById('email').value.toLowerCase().trim();
    const password = document.getElementById('password').value;
    const rememberMe = document.getElementById('rememberMe')?.checked || false;
    
    // Simulate API call
    setTimeout(() => {
        try {
            const user = authenticateUser(email, password);
            
            if (user) {
                // Update last login
                user.lastLogin = new Date().toISOString();
                updateUserData(user);
                
                // Store session
                storeUserSession(user, rememberMe);
                
                // Show success message
                showNotification('Login successful! Redirecting to dashboard...', 'success');
                
                // Redirect to dashboard
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 1500);
                
            } else {
                showFieldError(document.getElementById('email'), 'Invalid email or password');
                showFieldError(document.getElementById('password'), 'Invalid email or password');
            }
            
        } catch (error) {
            showNotification('An error occurred during login. Please try again.', 'error');
        } finally {
            // Reset button state
            btnText.style.display = 'inline';
            btnLoading.style.display = 'none';
            submitBtn.disabled = false;
        }
    }, 1500);
}

// Password toggle functionality
function initPasswordToggle() {
    const toggleButtons = document.querySelectorAll('.toggle-password');
    
    toggleButtons.forEach(button => {
        button.addEventListener('click', function() {
            const targetId = this.getAttribute('data-target');
            const passwordInput = document.getElementById(targetId);
            const icon = this.querySelector('i');
            
            if (passwordInput.type === 'password') {
                passwordInput.type = 'text';
                icon.classList.remove('fa-eye');
                icon.classList.add('fa-eye-slash');
            } else {
                passwordInput.type = 'password';
                icon.classList.remove('fa-eye-slash');
                icon.classList.add('fa-eye');
            }
        });
    });
}

// Password strength indicator
function initPasswordStrength() {
    const passwordInput = document.getElementById('password');
    const strengthFill = document.querySelector('.strength-fill');
    const strengthText = document.getElementById('strengthText');
    
    if (!passwordInput) return;
    
    passwordInput.addEventListener('input', function() {
        const password = this.value;
        const strength = calculatePasswordStrength(password);
        
        // Update strength bar
        strengthFill.style.width = strength.percentage + '%';
        strengthFill.className = 'strength-fill strength-' + strength.level;
        
        // Update strength text
        strengthText.textContent = strength.text;
        strengthText.className = 'strength-text strength-' + strength.level;
    });
}

// Calculate password strength
function calculatePasswordStrength(password) {
    let score = 0;
    let feedback = [];
    
    if (password.length >= 8) score += 1;
    else feedback.push('At least 8 characters');
    
    if (/[a-z]/.test(password)) score += 1;
    else feedback.push('Lowercase letter');
    
    if (/[A-Z]/.test(password)) score += 1;
    else feedback.push('Uppercase letter');
    
    if (/[0-9]/.test(password)) score += 1;
    else feedback.push('Number');
    
    if (/[^A-Za-z0-9]/.test(password)) score += 1;
    else feedback.push('Special character');
    
    if (password.length >= 12) score += 1;
    
    const percentage = (score / 6) * 100;
    
    if (percentage < 40) {
        return {
            level: 'weak',
            text: 'Weak',
            percentage: percentage,
            feedback: feedback
        };
    } else if (percentage < 70) {
        return {
            level: 'medium',
            text: 'Medium',
            percentage: percentage,
            feedback: feedback
        };
    } else {
        return {
            level: 'strong',
            text: 'Strong',
            percentage: percentage,
            feedback: feedback
        };
    }
}

// Social authentication
function initSocialAuth() {
    const socialButtons = document.querySelectorAll('.social-btn');
    
    socialButtons.forEach(button => {
        button.addEventListener('click', function() {
            const provider = this.classList.contains('google') ? 'Google' : 'Facebook';
            
            // Simulate social authentication
            simulateSocialAuth(provider);
        });
    });
}

function simulateSocialAuth(provider) {
    showNotification(`Redirecting to ${provider} authentication...`, 'info');
    
    setTimeout(() => {
        // Simulate successful social auth
        const socialUser = {
            id: generateUserId(),
            firstName: 'Social',
            lastName: 'User',
            email: `social.user${Date.now()}@example.com`,
            userType: 'individual',
            createdAt: new Date().toISOString(),
            lastLogin: new Date().toISOString(),
            isActive: true,
            services: [],
            preferences: {
                notifications: true,
                marketing: false
            },
            socialProvider: provider
        };
        
        storeUserData(socialUser);
        storeUserSession(socialUser, false);
        
        showNotification(`${provider} authentication successful!`, 'success');
        
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1500);
    }, 2000);
}

// Utility functions
function validateField(field) {
    const fieldName = field.name;
    const value = field.value.trim();
    
    clearFieldError(field);
    
    switch (fieldName) {
        case 'firstName':
        case 'lastName':
            if (!value) {
                showFieldError(field, `${fieldName === 'firstName' ? 'First' : 'Last'} name is required`);
            } else if (value.length < 2) {
                showFieldError(field, `${fieldName === 'firstName' ? 'First' : 'Last'} name must be at least 2 characters`);
            }
            break;
            
        case 'email':
            if (!value) {
                showFieldError(field, 'Email address is required');
            } else if (!isValidEmail(value)) {
                showFieldError(field, 'Please enter a valid email address');
            } else if (emailExists(value)) {
                showFieldError(field, 'An account with this email already exists');
            }
            break;
            
        case 'phone':
            if (value && !isValidPhone(value)) {
                showFieldError(field, 'Please enter a valid phone number');
            }
            break;
            
        case 'password':
            if (!value) {
                showFieldError(field, 'Password is required');
            } else if (value.length < 8) {
                showFieldError(field, 'Password must be at least 8 characters long');
            }
            break;
            
        case 'confirmPassword':
            const password = document.getElementById('password').value;
            if (!value) {
                showFieldError(field, 'Please confirm your password');
            } else if (value !== password) {
                showFieldError(field, 'Passwords do not match');
            }
            break;
            
        case 'userType':
            if (!value) {
                showFieldError(field, 'Please select an account type');
            }
            break;
            
        case 'companyName':
            const userType = document.getElementById('userType').value;
            if (userType === 'business' && !value) {
                showFieldError(field, 'Company name is required for business accounts');
            }
            break;
    }
}

function validateLoginField(field) {
    const fieldName = field.name;
    const value = field.value.trim();
    
    clearFieldError(field);
    
    switch (fieldName) {
        case 'email':
            if (!value) {
                showFieldError(field, 'Email address is required');
            } else if (!isValidEmail(value)) {
                showFieldError(field, 'Please enter a valid email address');
            }
            break;
            
        case 'password':
            if (!value) {
                showFieldError(field, 'Password is required');
            }
            break;
    }
}

function showFieldError(field, message) {
    field.classList.add('error');
    const errorElement = document.getElementById(field.id + 'Error');
    if (errorElement) {
        errorElement.textContent = message;
    }
}

function clearFieldError(field) {
    field.classList.remove('error');
    const errorElement = document.getElementById(field.id + 'Error');
    if (errorElement) {
        errorElement.textContent = '';
    }
}

function clearAllErrors() {
    const errorElements = document.querySelectorAll('.error-message');
    errorElements.forEach(element => {
        element.textContent = '';
    });
    
    const errorInputs = document.querySelectorAll('.error');
    errorInputs.forEach(input => {
        input.classList.remove('error');
    });
}

// Validation helpers
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function isValidPhone(phone) {
    const phoneRegex = /^[\d\s\-\+\(\)]+$/;
    return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10;
}

function isStrongPassword(password) {
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    
    return hasUpperCase && hasLowerCase && hasNumbers && hasSpecialChar;
}

// Local storage functions
function storeUserData(userData) {
    let users = JSON.parse(localStorage.getItem('users') || '[]');
    
    // Check if user already exists
    const existingUserIndex = users.findIndex(u => u.email === userData.email);
    
    if (existingUserIndex >= 0) {
        users[existingUserIndex] = userData;
    } else {
        users.push(userData);
    }
    
    localStorage.setItem('users', JSON.stringify(users));
}

function updateUserData(userData) {
    storeUserData(userData);
}

function getUserData(email) {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    return users.find(u => u.email === email.toLowerCase());
}

function emailExists(email) {
    return getUserData(email) !== undefined;
}

function authenticateUser(email, password) {
    const user = getUserData(email);
    if (user && user.password === hashPassword(password)) {
        return user;
    }
    return null;
}

function storeUserSession(user, rememberMe = false) {
    const sessionData = {
        userId: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        loginTime: new Date().toISOString(),
        rememberMe: rememberMe
    };
    
    if (rememberMe) {
        localStorage.setItem('userSession', JSON.stringify(sessionData));
    } else {
        sessionStorage.setItem('userSession', JSON.stringify(sessionData));
    }
}

function getUserSession() {
    const session = localStorage.getItem('userSession') || sessionStorage.getItem('userSession');
    return session ? JSON.parse(session) : null;
}

function clearUserSession() {
    localStorage.removeItem('userSession');
    sessionStorage.removeItem('userSession');
}

function generateUserId() {
    return 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

function hashPassword(password) {
    // Simple hash function for demo purposes
    // In production, use a proper hashing library like bcrypt
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
        const char = password.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash; // Convert to 32bit integer
    }
    return hash.toString();
}

function sendWelcomeEmail(email, firstName) {
    // Simulate sending welcome email
    console.log(`Welcome email sent to ${email} for ${firstName}`);
}

// Check if user is logged in
function isUserLoggedIn() {
    return getUserSession() !== null;
}

// Redirect if already logged in
if (window.location.pathname.includes('login.html') || window.location.pathname.includes('register.html')) {
    if (isUserLoggedIn()) {
        window.location.href = 'dashboard.html';
    }
}