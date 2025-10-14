// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
  
  // Generate stars for background
  const starsContainer = document.getElementById('stars');
  if (starsContainer) {
    for (let i = 0; i < 100; i++) {
      const star = document.createElement('div');
      star.className = 'star';
      star.style.left = Math.random() * 100 + '%';
      star.style.top = Math.random() * 100 + '%';
      star.style.animationDelay = Math.random() * 3 + 's';
      starsContainer.appendChild(star);
    }
  }

  // Get elements
  const loginToggle = document.getElementById('loginToggle');
  const signupToggle = document.getElementById('signupToggle');
  const toggleSlider = document.getElementById('toggleSlider');
  const loginForm = document.getElementById('loginForm');
  const signupForm = document.getElementById('signupForm');
  const formTitle = document.getElementById('formTitle');
  const formSubtitle = document.getElementById('formSubtitle');

  // Toggle to Sign In
  loginToggle.addEventListener('click', function() {
    // Update toggle buttons
    loginToggle.classList.add('active');
    signupToggle.classList.remove('active');
    
    // Move slider
    toggleSlider.classList.remove('signup');
    
    // Show login form, hide signup form
    loginForm.classList.add('active');
    signupForm.classList.remove('active');
    
    // Update header text
    formTitle.textContent = 'Welcome Back';
    formSubtitle.textContent = 'Sign in to continue your journey';
  });

  // Toggle to Sign Up
  signupToggle.addEventListener('click', function() {
    // Update toggle buttons
    signupToggle.classList.add('active');
    loginToggle.classList.remove('active');
    
    // Move slider
    toggleSlider.classList.add('signup');
    
    // Show signup form, hide login form
    signupForm.classList.add('active');
    loginForm.classList.remove('active');
    
    // Update header text
    formTitle.textContent = 'Create Account';
    formSubtitle.textContent = 'Join us and start your journey';
  });

  // Helper function to show messages
  function showMessage(message, type, formElement) {
    // Remove any existing messages
    const existingMessage = formElement.querySelector('.message');
    if (existingMessage) {
      existingMessage.remove();
    }

    // Create new message element
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.textContent = message;
    
    // Insert at the beginning of the form
    formElement.insertBefore(messageDiv, formElement.firstChild);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
      if (messageDiv.parentNode) {
        messageDiv.remove();
      }
    }, 5000);
  }

  // Helper function to disable/enable form
  function setFormLoading(formElement, isLoading) {
    const submitBtn = formElement.querySelector('.submit-btn');
    const inputs = formElement.querySelectorAll('.input-field');
    
    if (isLoading) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="loading"></span>Processing...';
      inputs.forEach(input => input.disabled = true);
    } else {
      submitBtn.disabled = false;
      submitBtn.innerHTML = formElement.id === 'loginForm' ? 'Sign In' : 'Sign Up';
      inputs.forEach(input => input.disabled = false);
    }
  }

  // Login form submission
  loginForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const email = loginForm.querySelector('input[name="email"]').value;
    const password = loginForm.querySelector('input[name="password"]').value;

    // Basic validation
    if (!email || !password) {
      showMessage('Please fill in all fields', 'error', loginForm);
      return;
    }

    setFormLoading(loginForm, true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        // Store token in localStorage
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        
        showMessage('Login successful! Redirecting...', 'success', loginForm);
        
        // Redirect to home page after 1 second
        setTimeout(() => {
          window.location.href = '/home';
        }, 1000);
      } else {
        showMessage(data.error || 'Login failed', 'error', loginForm);
        setFormLoading(loginForm, false);
      }
    } catch (error) {
      console.error('Login error:', error);
      showMessage('Network error. Please try again.', 'error', loginForm);
      setFormLoading(loginForm, false);
    }
  });

  // Signup form submission
  signupForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const fullName = signupForm.querySelector('input[name="fullName"]').value;
    const email = signupForm.querySelector('input[name="email"]').value;
    const username = signupForm.querySelector('input[name="username"]').value;
    const password = signupForm.querySelector('input[name="password"]').value;

    // Basic validation
    if (!fullName || !email || !username || !password) {
      showMessage('Please fill in all fields', 'error', signupForm);
      return;
    }

    if (password.length < 6) {
      showMessage('Password must be at least 6 characters', 'error', signupForm);
      return;
    }

    setFormLoading(signupForm, true);

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ fullName, email, username, password }),
      });

      const data = await response.json();

      if (response.ok) {
        // Store token in localStorage
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        
        showMessage('Registration successful! Redirecting...', 'success', signupForm);
        
        // Redirect to home page after 1 second
        setTimeout(() => {
          window.location.href = '/home';
        }, 1000);
      } else {
        showMessage(data.error || 'Registration failed', 'error', signupForm);
        setFormLoading(signupForm, false);
      }
    } catch (error) {
      console.error('Signup error:', error);
      showMessage('Network error. Please try again.', 'error', signupForm);
      setFormLoading(signupForm, false);
    }
  });

  // Google button handlers
  const googleButtons = document.querySelectorAll('.google-btn');
  googleButtons.forEach(button => {
    button.addEventListener('click', function() {
      // Redirect to Google OAuth
      window.location.href = '/api/auth/google';
    });
  });

  // Check for error in URL (from Google OAuth failure)
  const urlParams = new URLSearchParams(window.location.search);
  const error = urlParams.get('error');
  if (error) {
    let errorMessage = 'Authentication failed';
    if (error === 'google_auth_failed') {
      errorMessage = 'Google authentication failed. Please try again.';
    } else if (error === 'auth_failed') {
      errorMessage = 'Authentication failed. Please try again.';
    }
    showMessage(errorMessage, 'error', loginForm);
  }

});