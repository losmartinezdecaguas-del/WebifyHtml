// Main application controller for the Batcomputer interface

class BatcomputerApp {
  constructor() {
    this.isInitialized = false;
    this.loadingTimeout = null;
    
    this.init();
  }

  async init() {
    // Show loading screen
    this.showLoadingScreen();
    
    // Initialize Lucide icons
    if (window.lucide) {
      lucide.createIcons();
    }
    
    // Wait for minimum loading time for dramatic effect
    await this.simulateLoading();
    
    // Initialize all systems
    this.initializeSystems();
    
    // Setup global event listeners
    this.setupGlobalListeners();
    
    // Setup search functionality
    this.setupSearchFunctionality();
    
    // Setup control buttons
    this.setupControlButtons();
    
    // Mark as initialized
    this.isInitialized = true;
    
    // Check authentication and show appropriate screen
    this.checkAuthenticationStatus();
  }

  showLoadingScreen() {
    const loadingScreen = document.getElementById('loading-screen');
    if (loadingScreen) {
      DOMUtils.show(loadingScreen);
    }
  }

  async simulateLoading() {
    return new Promise((resolve) => {
      // Animate loading progress
      const progressBar = document.querySelector('.loading-progress');
      if (progressBar) {
        let width = 0;
        const interval = setInterval(() => {
          width += Math.random() * 15;
          if (width >= 100) {
            width = 100;
            clearInterval(interval);
            setTimeout(resolve, 500); // Extra delay for completion
          }
          progressBar.style.width = width + '%';
        }, 150);
      } else {
        setTimeout(resolve, 2000);
      }
    });
  }

  initializeSystems() {
    // Systems are already initialized by their respective modules
    // This is where we would initialize any additional systems
    console.log('All systems initialized');
  }

  setupGlobalListeners() {
    // Handle clicks outside access denied modal
    document.addEventListener('click', (e) => {
      const accessDenied = document.getElementById('access-denied');
      if (accessDenied && !accessDenied.classList.contains('hidden')) {
        if (e.target === accessDenied) {
          DOMUtils.hide(accessDenied);
        }
      }
    });

    // Handle escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const accessDenied = document.getElementById('access-denied');
        if (accessDenied && !accessDenied.classList.contains('hidden')) {
          DOMUtils.hide(accessDenied);
        }
      }
    });

    // Handle browser back/forward buttons
    window.addEventListener('popstate', (e) => {
      if (authSystem.isLoggedIn()) {
        const moduleId = e.state?.module || 'overview';
        moduleSystem.switchToModule(moduleId);
      }
    });

    // Handle browser refresh/close
    window.addEventListener('beforeunload', (e) => {
      if (authSystem.isLoggedIn()) {
        authSystem.logActivity('Session ended (browser closed)');
      }
    });

    // Handle visibility change (tab switching)
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        authSystem.logActivity('Interface minimized');
      } else {
        authSystem.logActivity('Interface restored');
      }
    });
  }

  setupSearchFunctionality() {
    const searchInput = document.querySelector('.search-input');
    if (searchInput) {
      let searchTimeout;
      
      searchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        const query = e.target.value.trim();
        
        searchTimeout = setTimeout(() => {
          if (query.length > 0) {
            this.performSearch(query);
          } else {
            this.clearSearchResults();
          }
        }, 300);
      });

      // Handle search on Enter key
      searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          const query = e.target.value.trim();
          if (query.length > 0) {
            this.performSearch(query);
          }
        }
      });
    }
  }

  performSearch(query) {
    console.log('Searching for:', query);
    
    // Get current module data
    const currentModule = moduleSystem.getCurrentModule();
    
    if (currentModule === 'database') {
      this.searchDatabase(query);
    }
    
    // Log search activity
    authSystem.logActivity(`Searched for: ${query}`);
  }

  searchDatabase(query) {
    const criminals = moduleSystem.getModuleData('database') || [];
    const results = criminals.filter(criminal => 
      criminal.name.toLowerCase().includes(query.toLowerCase()) ||
      criminal.id.toLowerCase().includes(query.toLowerCase()) ||
      criminal.status.toLowerCase().includes(query.toLowerCase())
    );

    this.displaySearchResults(results);
  }

  displaySearchResults(results) {
    const tableBody = document.getElementById('database-records');
    if (!tableBody) return;

    tableBody.innerHTML = '';
    
    if (results.length === 0) {
      const row = document.createElement('tr');
      row.innerHTML = '<td colspan="5" style="text-align: center; color: var(--text-muted);">No records found</td>';
      tableBody.appendChild(row);
      return;
    }

    results.forEach(criminal => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${criminal.id}</td>
        <td>${criminal.name}</td>
        <td>${criminal.status}</td>
        <td><span class="priority-${criminal.priority.toLowerCase()}">${criminal.priority}</span></td>
        <td>${TimeUtils.getRelativeTime(criminal.lastUpdated)}</td>
      `;
      tableBody.appendChild(row);
    });
  }

  clearSearchResults() {
    // Reload the full dataset
    moduleSystem.loadModuleContent('database');
  }

  setupControlButtons() {
    // Refresh buttons
    document.querySelectorAll('.control-button').forEach(button => {
      if (button.textContent.includes('Refresh')) {
        button.addEventListener('click', () => {
          this.refreshCurrentModule();
        });
      }
    });

    // Emergency protocol button
    const emergencyButton = document.querySelector('.control-button.emergency');
    if (emergencyButton) {
      emergencyButton.addEventListener('click', () => {
        this.activateEmergencyProtocol();
      });
    }

    // Camera feed interactions
    document.querySelectorAll('.camera-item').forEach(camera => {
      camera.addEventListener('click', () => {
        const cameraId = camera.getAttribute('data-camera');
        this.selectCamera(cameraId);
      });
    });

    // Communication channel buttons
    document.querySelectorAll('.channel-button').forEach(button => {
      button.addEventListener('click', (e) => {
        e.stopPropagation();
        const channelItem = button.closest('.channel-item');
        const channelName = channelItem.querySelector('.channel-name').textContent;
        this.initiateCall(channelName);
      });
    });
  }

  refreshCurrentModule() {
    const currentModule = moduleSystem.getCurrentModule();
    moduleSystem.loadModuleContent(currentModule);
    authSystem.logActivity(`Refreshed ${currentModule} module`);
    
    // Visual feedback
    const button = event.target.closest('.control-button');
    if (button) {
      const originalText = button.innerHTML;
      button.innerHTML = '<i data-lucide="loader-2"></i> Refreshing...';
      button.disabled = true;
      
      setTimeout(() => {
        button.innerHTML = originalText;
        button.disabled = false;
        if (window.lucide) {
          lucide.createIcons();
        }
      }, 1000);
    }
  }

  activateEmergencyProtocol() {
    if (!authSystem.hasAccess('alpha')) {
      moduleSystem.showAccessDenied();
      return;
    }

    const confirmation = confirm('Are you sure you want to activate emergency protocol?');
    if (confirmation) {
      authSystem.logActivity('Emergency protocol activated');
      
      // Visual feedback
      const protocolItems = document.querySelectorAll('.protocol-status');
      protocolItems.forEach(status => {
        status.classList.add('active');
        status.classList.remove('inactive');
        status.textContent = 'ACTIVE';
      });
      
      // Show alert
      setTimeout(() => {
        alert('Emergency protocol activated. All security measures are now online.');
      }, 500);
    }
  }

  selectCamera(cameraId) {
    // Remove previous selections
    document.querySelectorAll('.camera-item').forEach(camera => {
      DOMUtils.removeClass(camera, 'selected');
    });

    // Select current camera
    const selectedCamera = document.querySelector(`[data-camera="${cameraId}"]`);
    if (selectedCamera) {
      DOMUtils.addClass(selectedCamera, 'selected');
      authSystem.logActivity(`Selected camera ${cameraId}`);
    }
  }

  initiateCall(channelName) {
    if (!authSystem.hasAccess('alpha')) {
      moduleSystem.showAccessDenied();
      return;
    }

    authSystem.logActivity(`Initiated call to ${channelName}`);
    
    // Visual feedback
    const channelItems = document.querySelectorAll('.channel-item');
    channelItems.forEach(item => {
      const name = item.querySelector('.channel-name').textContent;
      const status = item.querySelector('.channel-status');
      
      if (name === channelName) {
        status.textContent = 'CONNECTING...';
        
        setTimeout(() => {
          status.textContent = 'CONNECTED';
          DOMUtils.addClass(item, 'active');
        }, 2000);
      } else {
        DOMUtils.removeClass(item, 'active');
      }
    });
  }

  checkAuthenticationStatus() {
    // This will trigger the appropriate screen based on session
    // The auth system handles this automatically
  }

  // Public methods
  isReady() {
    return this.isInitialized;
  }

  getCurrentTime() {
    return TimeUtils.formatDateTime();
  }

  getSystemStatus() {
    return {
      authenticated: authSystem.isLoggedIn(),
      currentUser: authSystem.getCurrentUser(),
      currentModule: moduleSystem.getCurrentModule(),
      uptime: Date.now() - (Storage.get('batcomputer_session')?.createdAt || Date.now())
    };
  }
}

// Initialize the application when the DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  // Create global app instance
  window.batcomputerApp = new BatcomputerApp();
});

// Handle any global errors
window.addEventListener('error', (e) => {
  console.error('Application error:', e.error);
  
  // Log error if auth system is available
  if (window.authSystem) {
    authSystem.logActivity(`System error: ${e.error.message}`);
  }
});

// Handle unhandled promise rejections
window.addEventListener('unhandledrejection', (e) => {
  console.error('Unhandled promise rejection:', e.reason);
  
  // Log error if auth system is available
  if (window.authSystem) {
    authSystem.logActivity(`Promise rejection: ${e.reason}`);
  }
});

// Export app for debugging
window.BatcomputerApp = BatcomputerApp;
