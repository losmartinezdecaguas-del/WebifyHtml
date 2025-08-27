// Authentication system for the Batcomputer interface

class AuthSystem {
  constructor() {
    this.isAuthenticated = false;
    this.currentUser = null;
    this.sessionTimeout = 30 * 60 * 1000; // 30 minutes
    this.sessionTimer = null;
    
    // Mock user database
    this.users = {
      'batman': { 
        password: SecurityUtils.hashPassword('gotham123'), 
        name: 'Bruce Wayne',
        clearanceLevels: ['alpha', 'beta', 'gamma', 'delta']
      },
      'robin': { 
        password: SecurityUtils.hashPassword('sidekick456'), 
        name: 'Tim Drake',
        clearanceLevels: ['beta', 'gamma', 'delta']
      },
      'oracle': { 
        password: SecurityUtils.hashPassword('birdofprey789'), 
        name: 'Barbara Gordon',
        clearanceLevels: ['alpha', 'beta', 'gamma', 'delta']
      },
      'agent': { 
        password: SecurityUtils.hashPassword('classified'), 
        name: 'Field Agent',
        clearanceLevels: ['gamma', 'delta']
      }
    };
    
    this.init();
  }

  init() {
    // Check for existing session
    this.checkExistingSession();
    
    // Setup form listeners
    this.setupLoginForm();
    
    // Setup logout button
    this.setupLogoutButton();
    
    // Listen for auth events
    eventBus.on('auth:logout', () => this.logout());
    eventBus.on('auth:sessionExpired', () => this.handleSessionExpired());
  }

  checkExistingSession() {
    const sessionData = Storage.get('batcomputer_session');
    
    if (sessionData && sessionData.expiresAt > Date.now()) {
      this.currentUser = sessionData.user;
      this.isAuthenticated = true;
      this.showDashboard();
      this.startSessionTimer();
      this.logActivity('Session resumed');
    } else {
      // Clear invalid session
      Storage.remove('batcomputer_session');
      this.showLogin();
    }
  }

  setupLoginForm() {
    const loginForm = document.getElementById('login-form');
    if (!loginForm) return;

    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      this.handleLogin(e);
    });
  }

  setupLogoutButton() {
    const logoutButton = document.getElementById('logout-button');
    if (!logoutButton) return;

    logoutButton.addEventListener('click', () => {
      this.logout();
    });
  }

  async handleLogin(event) {
    const formData = new FormData(event.target);
    const credentials = {
      username: formData.get('username').toLowerCase(),
      password: formData.get('password'),
      clearance: formData.get('clearance')
    };

    // Validate form
    const validation = ValidationUtils.validateForm(credentials, {
      username: { required: true, minLength: 3 },
      password: { required: true, minLength: 6 },
      clearance: { required: true }
    });

    if (!validation.isValid) {
      this.showLoginError('Please fill in all required fields correctly.');
      return;
    }

    // Show loading state
    this.setLoginLoading(true);

    // Simulate async authentication
    setTimeout(() => {
      const result = this.authenticateUser(credentials);
      this.setLoginLoading(false);

      if (result.success) {
        this.loginSuccess(result.user, credentials.clearance);
      } else {
        this.showLoginError(result.message);
      }
    }, 1000);
  }

  authenticateUser(credentials) {
    const { username, password, clearance } = credentials;
    
    // Check if user exists
    const user = this.users[username];
    if (!user) {
      return { 
        success: false, 
        message: 'Invalid agent identifier. Access denied.' 
      };
    }

    // Verify password
    const hashedPassword = SecurityUtils.hashPassword(password);
    if (user.password !== hashedPassword) {
      return { 
        success: false, 
        message: 'Invalid security code. Access denied.' 
      };
    }

    // Check clearance level
    if (!user.clearanceLevels.includes(clearance)) {
      return { 
        success: false, 
        message: 'Insufficient clearance level for this user.' 
      };
    }

    return { 
      success: true, 
      user: {
        username,
        name: user.name,
        clearance,
        availableClearances: user.clearanceLevels
      }
    };
  }

  loginSuccess(user, clearance) {
    this.currentUser = { ...user, clearance };
    this.isAuthenticated = true;

    // Create session
    const sessionData = {
      user: this.currentUser,
      createdAt: Date.now(),
      expiresAt: Date.now() + this.sessionTimeout,
      sessionId: SecurityUtils.generateSecureToken()
    };

    Storage.set('batcomputer_session', sessionData);

    // Clear login form
    document.getElementById('login-form').reset();
    this.hideLoginError();

    // Show dashboard
    this.showDashboard();
    this.startSessionTimer();
    this.logActivity('User authenticated successfully');

    // Emit auth event
    eventBus.emit('auth:login', this.currentUser);
  }

  logout() {
    // Clear session
    Storage.remove('batcomputer_session');
    
    // Reset auth state
    this.isAuthenticated = false;
    this.currentUser = null;
    
    // Clear session timer
    if (this.sessionTimer) {
      clearTimeout(this.sessionTimer);
      this.sessionTimer = null;
    }

    // Show login screen
    this.showLogin();
    this.logActivity('User logged out');

    // Emit auth event
    eventBus.emit('auth:logout');
  }

  handleSessionExpired() {
    this.showLoginError('Session expired. Please login again.');
    this.logout();
  }

  startSessionTimer() {
    if (this.sessionTimer) {
      clearTimeout(this.sessionTimer);
    }

    this.sessionTimer = setTimeout(() => {
      this.handleSessionExpired();
    }, this.sessionTimeout);
  }

  extendSession() {
    if (!this.isAuthenticated) return;

    const sessionData = Storage.get('batcomputer_session');
    if (sessionData) {
      sessionData.expiresAt = Date.now() + this.sessionTimeout;
      Storage.set('batcomputer_session', sessionData);
      this.startSessionTimer();
    }
  }

  showLogin() {
    DOMUtils.hide(document.getElementById('loading-screen'));
    DOMUtils.hide(document.getElementById('dashboard-container'));
    DOMUtils.show(document.getElementById('login-container'));
  }

  showDashboard() {
    DOMUtils.hide(document.getElementById('loading-screen'));
    DOMUtils.hide(document.getElementById('login-container'));
    DOMUtils.show(document.getElementById('dashboard-container'));
    
    // Update user info in header
    this.updateUserInfo();
  }

  updateUserInfo() {
    if (!this.currentUser) return;

    const userNameElement = document.getElementById('user-name');
    const userClearanceElement = document.getElementById('user-clearance');

    if (userNameElement) {
      userNameElement.textContent = this.currentUser.name;
    }

    if (userClearanceElement) {
      userClearanceElement.textContent = `${this.currentUser.clearance.toUpperCase()} CLEARANCE`;
    }
  }

  setLoginLoading(isLoading) {
    const submitButton = document.querySelector('.login-button');
    const buttonText = submitButton.querySelector('.button-text');
    
    if (isLoading) {
      submitButton.disabled = true;
      buttonText.textContent = 'AUTHENTICATING...';
      DOMUtils.addClass(submitButton, 'loading');
    } else {
      submitButton.disabled = false;
      buttonText.textContent = 'AUTHENTICATE';
      DOMUtils.removeClass(submitButton, 'loading');
    }
  }

  showLoginError(message) {
    const errorElement = document.getElementById('login-error');
    if (errorElement) {
      errorElement.textContent = message;
      DOMUtils.show(errorElement);
      
      // Auto-hide after 5 seconds
      setTimeout(() => {
        this.hideLoginError();
      }, 5000);
    }
  }

  hideLoginError() {
    const errorElement = document.getElementById('login-error');
    if (errorElement) {
      DOMUtils.hide(errorElement);
    }
  }

  logActivity(activity) {
    const activities = Storage.get('batcomputer_activities') || [];
    activities.unshift({
      time: new Date(),
      text: activity,
      user: this.currentUser?.name || 'System'
    });
    
    // Keep only last 50 activities
    if (activities.length > 50) {
      activities.splice(50);
    }
    
    Storage.set('batcomputer_activities', activities);
    eventBus.emit('activity:new', { time: new Date(), text: activity });
  }

  // Public methods for checking access
  hasAccess(requiredClearance) {
    if (!this.isAuthenticated || !this.currentUser) {
      return false;
    }
    
    return SecurityUtils.validateClearanceLevel(
      this.currentUser.clearance, 
      requiredClearance
    );
  }

  getCurrentUser() {
    return this.currentUser;
  }

  isLoggedIn() {
    return this.isAuthenticated;
  }

  getClearanceLevel() {
    return this.currentUser?.clearance || null;
  }

  // Activity monitoring for session extension
  monitorActivity() {
    const events = ['click', 'keypress', 'mousemove', 'scroll'];
    
    events.forEach(event => {
      document.addEventListener(event, () => {
        if (this.isAuthenticated) {
          this.extendSession();
        }
      });
    });
  }
}

// Initialize authentication system
const authSystem = new AuthSystem();

// Start activity monitoring
authSystem.monitorActivity();

// Export to global scope
window.authSystem = authSystem;
