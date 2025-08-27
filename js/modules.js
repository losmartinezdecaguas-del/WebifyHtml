// Module system for the Batcomputer interface

class ModuleSystem {
  constructor() {
    this.activeModule = 'overview';
    this.modules = new Map();
    this.moduleData = new Map();
    
    this.init();
  }

  init() {
    this.registerModules();
    this.setupNavigation();
    this.setupModuleData();
    
    // Listen for auth events
    eventBus.on('auth:login', (user) => this.updateModuleAccess(user));
    eventBus.on('auth:logout', () => this.resetModuleAccess());
  }

  registerModules() {
    // Register all available modules with their requirements
    this.modules.set('overview', {
      name: 'Overview',
      clearance: null, // Always accessible
      element: document.getElementById('overview-module'),
      navButton: document.querySelector('[data-module="overview"]')
    });

    this.modules.set('surveillance', {
      name: 'Surveillance',
      clearance: 'gamma',
      element: document.getElementById('surveillance-module'),
      navButton: document.querySelector('[data-module="surveillance"]')
    });

    this.modules.set('database', {
      name: 'Database',
      clearance: 'beta',
      element: document.getElementById('database-module'),
      navButton: document.querySelector('[data-module="database"]')
    });

    this.modules.set('communications', {
      name: 'Communications',
      clearance: 'alpha',
      element: document.getElementById('communications-module'),
      navButton: document.querySelector('[data-module="communications"]')
    });

    this.modules.set('analytics', {
      name: 'Analytics',
      clearance: 'beta',
      element: document.getElementById('analytics-module'),
      navButton: document.querySelector('[data-module="analytics"]')
    });

    this.modules.set('security', {
      name: 'Security',
      clearance: 'alpha',
      element: document.getElementById('security-module'),
      navButton: document.querySelector('[data-module="security"]')
    });
  }

  setupNavigation() {
    const navButtons = document.querySelectorAll('.nav-item[data-module]');
    
    navButtons.forEach(button => {
      button.addEventListener('click', (e) => {
        const moduleId = button.getAttribute('data-module');
        this.switchToModule(moduleId);
      });
    });
  }

  setupModuleData() {
    // Initialize with mock data
    const mockData = RandomUtils.generateMockData();
    this.moduleData.set('database', mockData.criminals);
    this.moduleData.set('activities', mockData.activities);
    
    // Setup dynamic content updates
    this.startDataUpdates();
  }

  updateModuleAccess(user) {
    this.modules.forEach((module, moduleId) => {
      const hasAccess = !module.clearance || 
        SecurityUtils.validateClearanceLevel(user.clearance, module.clearance);
      
      if (module.navButton) {
        if (hasAccess) {
          DOMUtils.removeClass(module.navButton, 'disabled');
          module.navButton.setAttribute('title', '');
        } else {
          DOMUtils.addClass(module.navButton, 'disabled');
          module.navButton.setAttribute('title', 
            `Requires ${module.clearance.toUpperCase()} clearance or higher`);
        }
      }
    });

    // Update overview module with clearance info
    this.updateOverviewModule(user);
    
    // Switch to overview if current module is not accessible
    const currentModule = this.modules.get(this.activeModule);
    if (currentModule && currentModule.clearance && 
        !SecurityUtils.validateClearanceLevel(user.clearance, currentModule.clearance)) {
      this.switchToModule('overview');
    }
  }

  resetModuleAccess() {
    this.modules.forEach((module) => {
      if (module.navButton) {
        DOMUtils.addClass(module.navButton, 'disabled');
      }
    });
    
    this.switchToModule('overview');
  }

  switchToModule(moduleId) {
    const module = this.modules.get(moduleId);
    if (!module) return;

    // Check access
    if (module.clearance && !authSystem.hasAccess(module.clearance)) {
      this.showAccessDenied();
      return;
    }

    // Hide current module
    const currentModule = this.modules.get(this.activeModule);
    if (currentModule && currentModule.element) {
      DOMUtils.removeClass(currentModule.element, 'active');
      DOMUtils.addClass(currentModule.element, 'hidden');
    }

    // Update navigation
    document.querySelectorAll('.nav-item').forEach(button => {
      DOMUtils.removeClass(button, 'active');
    });

    // Show new module
    if (module.element) {
      DOMUtils.removeClass(module.element, 'hidden');
      DOMUtils.addClass(module.element, 'active');
    }

    if (module.navButton) {
      DOMUtils.addClass(module.navButton, 'active');
    }

    this.activeModule = moduleId;

    // Load module-specific content
    this.loadModuleContent(moduleId);
    
    // Log activity
    authSystem.logActivity(`Accessed ${module.name} module`);
  }

  loadModuleContent(moduleId) {
    switch (moduleId) {
      case 'overview':
        this.loadOverviewContent();
        break;
      case 'surveillance':
        this.loadSurveillanceContent();
        break;
      case 'database':
        this.loadDatabaseContent();
        break;
      case 'communications':
        this.loadCommunicationsContent();
        break;
      case 'analytics':
        this.loadAnalyticsContent();
        break;
      case 'security':
        this.loadSecurityContent();
        break;
    }
  }

  loadOverviewContent() {
    // Update timestamp
    const timestampElement = document.getElementById('current-time');
    if (timestampElement) {
      timestampElement.textContent = TimeUtils.formatDateTime();
    }

    // Update activity log
    this.updateActivityLog();
  }

  updateOverviewModule(user) {
    // Update clearance display
    const clearanceLevelElement = document.getElementById('clearance-level');
    if (clearanceLevelElement) {
      clearanceLevelElement.textContent = `${user.clearance.toUpperCase()} CLEARANCE`;
    }

    // Update available modules list
    const availableModulesElement = document.getElementById('available-modules');
    if (availableModulesElement) {
      availableModulesElement.innerHTML = '';
      
      this.modules.forEach((module, moduleId) => {
        if (moduleId === 'overview') return; // Skip overview itself
        
        const hasAccess = !module.clearance || 
          SecurityUtils.validateClearanceLevel(user.clearance, module.clearance);
        
        if (hasAccess) {
          const li = DOMUtils.createElement('li', '', module.name);
          availableModulesElement.appendChild(li);
        }
      });
    }
  }

  updateActivityLog() {
    const activityLogElement = document.getElementById('activity-log');
    if (!activityLogElement) return;

    const activities = Storage.get('batcomputer_activities') || [];
    
    activityLogElement.innerHTML = '';
    
    activities.slice(0, 10).forEach(activity => {
      const activityItem = DOMUtils.createElement('div', 'activity-item');
      
      const timeElement = DOMUtils.createElement('span', 'activity-time', 
        TimeUtils.getRelativeTime(new Date(activity.time)));
      
      const textElement = DOMUtils.createElement('span', 'activity-text', activity.text);
      
      activityItem.appendChild(timeElement);
      activityItem.appendChild(textElement);
      activityLogElement.appendChild(activityItem);
    });
  }

  loadSurveillanceContent() {
    // Simulate camera feed updates
    const cameraItems = document.querySelectorAll('.camera-item');
    cameraItems.forEach((item, index) => {
      const status = item.querySelector('.camera-status');
      if (status && Math.random() > 0.8) {
        // Randomly toggle camera status for realism
        const isOnline = status.classList.contains('online');
        status.classList.toggle('online', !isOnline);
        status.classList.toggle('offline', isOnline);
        status.textContent = isOnline ? 'OFFLINE' : 'ONLINE';
      }
    });
  }

  loadDatabaseContent() {
    const tableBody = document.getElementById('database-records');
    if (!tableBody) return;

    const criminals = this.moduleData.get('database') || [];
    
    tableBody.innerHTML = '';
    
    criminals.forEach(criminal => {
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

  loadCommunicationsContent() {
    // Simulate channel status updates
    const channelItems = document.querySelectorAll('.channel-item');
    channelItems.forEach(item => {
      const status = item.querySelector('.channel-status');
      if (status && Math.random() > 0.9) {
        const statuses = ['CONNECTED', 'STANDBY', 'ENCRYPTED', 'BUSY'];
        status.textContent = RandomUtils.getRandomElement(statuses);
      }
    });
  }

  loadAnalyticsContent() {
    // Update analytics data - this would connect to real data sources
    console.log('Loading analytics content...');
  }

  loadSecurityContent() {
    // Update security protocol status
    const protocolItems = document.querySelectorAll('.protocol-item');
    protocolItems.forEach(item => {
      const status = item.querySelector('.protocol-status');
      if (status && Math.random() > 0.95) {
        const isActive = status.classList.contains('active');
        status.classList.toggle('active', !isActive);
        status.classList.toggle('inactive', isActive);
        status.textContent = isActive ? 'INACTIVE' : 'ACTIVE';
      }
    });
  }

  showAccessDenied() {
    const accessDeniedElement = document.getElementById('access-denied');
    if (accessDeniedElement) {
      DOMUtils.show(accessDeniedElement);
      
      // Auto-hide after 3 seconds
      setTimeout(() => {
        DOMUtils.hide(accessDeniedElement);
      }, 3000);
    }
  }

  startDataUpdates() {
    // Update timestamps every minute
    setInterval(() => {
      if (this.activeModule === 'overview') {
        const timestampElement = document.getElementById('current-time');
        if (timestampElement) {
          timestampElement.textContent = TimeUtils.formatDateTime();
        }
      }
    }, 60000);

    // Update module content every 30 seconds
    setInterval(() => {
      this.loadModuleContent(this.activeModule);
    }, 30000);

    // Listen for new activities
    eventBus.on('activity:new', () => {
      if (this.activeModule === 'overview') {
        this.updateActivityLog();
      }
    });
  }

  // Public methods
  getCurrentModule() {
    return this.activeModule;
  }

  getModuleData(moduleId) {
    return this.moduleData.get(moduleId);
  }

  setModuleData(moduleId, data) {
    this.moduleData.set(moduleId, data);
  }
}

// Initialize module system
const moduleSystem = new ModuleSystem();

// Export to global scope
window.moduleSystem = moduleSystem;
