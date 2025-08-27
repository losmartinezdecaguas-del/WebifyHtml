// Utility functions for the Batcomputer interface

/**
 * Storage utilities for session management
 */
const Storage = {
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('Storage set error:', error);
    }
  },

  get(key) {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error('Storage get error:', error);
      return null;
    }
  },

  remove(key) {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error('Storage remove error:', error);
    }
  },

  clear() {
    try {
      localStorage.clear();
    } catch (error) {
      console.error('Storage clear error:', error);
    }
  }
};

/**
 * Time formatting utilities
 */
const TimeUtils = {
  formatTime(date = new Date()) {
    return date.toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  },

  formatDate(date = new Date()) {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: '2-digit'
    });
  },

  formatDateTime(date = new Date()) {
    return `${this.formatDate(date)} ${this.formatTime(date)}`;
  },

  getRelativeTime(date) {
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  }
};

/**
 * Animation utilities
 */
const AnimationUtils = {
  fadeIn(element, duration = 300) {
    element.style.opacity = '0';
    element.style.display = 'block';
    
    let start = null;
    
    function animate(timestamp) {
      if (!start) start = timestamp;
      const progress = timestamp - start;
      const opacity = Math.min(progress / duration, 1);
      
      element.style.opacity = opacity;
      
      if (progress < duration) {
        requestAnimationFrame(animate);
      }
    }
    
    requestAnimationFrame(animate);
  },

  fadeOut(element, duration = 300) {
    let start = null;
    const initialOpacity = parseFloat(getComputedStyle(element).opacity);
    
    function animate(timestamp) {
      if (!start) start = timestamp;
      const progress = timestamp - start;
      const opacity = initialOpacity * (1 - progress / duration);
      
      element.style.opacity = Math.max(opacity, 0);
      
      if (progress < duration) {
        requestAnimationFrame(animate);
      } else {
        element.style.display = 'none';
      }
    }
    
    requestAnimationFrame(animate);
  },

  slideDown(element, duration = 300) {
    element.style.height = '0';
    element.style.overflow = 'hidden';
    element.style.display = 'block';
    
    const targetHeight = element.scrollHeight + 'px';
    
    let start = null;
    
    function animate(timestamp) {
      if (!start) start = timestamp;
      const progress = timestamp - start;
      const height = (element.scrollHeight * progress / duration) + 'px';
      
      element.style.height = height;
      
      if (progress < duration) {
        requestAnimationFrame(animate);
      } else {
        element.style.height = targetHeight;
        element.style.overflow = '';
      }
    }
    
    requestAnimationFrame(animate);
  }
};

/**
 * DOM utilities
 */
const DOMUtils = {
  createElement(tag, className = '', content = '') {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (content) element.textContent = content;
    return element;
  },

  show(element) {
    element.classList.remove('hidden');
    element.classList.add('active');
  },

  hide(element) {
    element.classList.add('hidden');
    element.classList.remove('active');
  },

  toggle(element) {
    element.classList.toggle('hidden');
    element.classList.toggle('active');
  },

  addClass(element, className) {
    element.classList.add(className);
  },

  removeClass(element, className) {
    element.classList.remove(className);
  },

  hasClass(element, className) {
    return element.classList.contains(className);
  }
};

/**
 * Validation utilities
 */
const ValidationUtils = {
  isEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  isStrongPassword(password) {
    // At least 8 characters, one uppercase, one lowercase, one number
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/;
    return passwordRegex.test(password);
  },

  sanitizeInput(input) {
    return input.replace(/[<>]/g, '');
  },

  validateForm(formData, rules) {
    const errors = {};
    
    for (const [field, rule] of Object.entries(rules)) {
      const value = formData[field];
      
      if (rule.required && (!value || value.trim() === '')) {
        errors[field] = `${field} is required`;
        continue;
      }
      
      if (value && rule.minLength && value.length < rule.minLength) {
        errors[field] = `${field} must be at least ${rule.minLength} characters`;
        continue;
      }
      
      if (value && rule.maxLength && value.length > rule.maxLength) {
        errors[field] = `${field} must be no more than ${rule.maxLength} characters`;
        continue;
      }
      
      if (value && rule.pattern && !rule.pattern.test(value)) {
        errors[field] = rule.message || `${field} format is invalid`;
      }
    }
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }
};

/**
 * Random utilities for generating mock data
 */
const RandomUtils = {
  generateId() {
    return Math.random().toString(36).substr(2, 9);
  },

  getRandomElement(array) {
    return array[Math.floor(Math.random() * array.length)];
  },

  getRandomNumber(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  },

  generateMockData() {
    return {
      criminals: [
        { id: 'CR001', name: 'Unknown Subject Alpha', status: 'Active', priority: 'High', lastUpdated: new Date(Date.now() - 3600000) },
        { id: 'CR002', name: 'Unknown Subject Beta', status: 'Apprehended', priority: 'Medium', lastUpdated: new Date(Date.now() - 7200000) },
        { id: 'CR003', name: 'Unknown Subject Gamma', status: 'Under Investigation', priority: 'Low', lastUpdated: new Date(Date.now() - 10800000) },
        { id: 'CR004', name: 'Unknown Subject Delta', status: 'Active', priority: 'High', lastUpdated: new Date(Date.now() - 14400000) },
        { id: 'CR005', name: 'Unknown Subject Epsilon', status: 'Escaped', priority: 'High', lastUpdated: new Date(Date.now() - 18000000) }
      ],
      activities: [
        { time: new Date(Date.now() - 300000), text: 'System security scan completed' },
        { time: new Date(Date.now() - 600000), text: 'Database backup initiated' },
        { time: new Date(Date.now() - 900000), text: 'User authentication successful' },
        { time: new Date(Date.now() - 1200000), text: 'Surveillance system online' },
        { time: new Date(Date.now() - 1500000), text: 'Network connectivity verified' }
      ]
    };
  }
};

/**
 * Security utilities
 */
const SecurityUtils = {
  hashPassword(password) {
    // Simple hash function for demo purposes
    // In production, use proper cryptographic libraries
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
      const char = password.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return hash.toString();
  },

  generateSecureToken() {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  },

  validateClearanceLevel(userLevel, requiredLevel) {
    const levels = {
      'delta': 1,
      'gamma': 2,
      'beta': 3,
      'alpha': 4
    };
    
    return levels[userLevel] >= levels[requiredLevel];
  }
};

/**
 * Event emitter for component communication
 */
class EventEmitter {
  constructor() {
    this.events = {};
  }

  on(event, callback) {
    if (!this.events[event]) {
      this.events[event] = [];
    }
    this.events[event].push(callback);
  }

  off(event, callback) {
    if (!this.events[event]) return;
    this.events[event] = this.events[event].filter(cb => cb !== callback);
  }

  emit(event, data) {
    if (!this.events[event]) return;
    this.events[event].forEach(callback => callback(data));
  }
}

// Global event emitter instance
const eventBus = new EventEmitter();

// Export utilities to global scope
window.Storage = Storage;
window.TimeUtils = TimeUtils;
window.AnimationUtils = AnimationUtils;
window.DOMUtils = DOMUtils;
window.ValidationUtils = ValidationUtils;
window.RandomUtils = RandomUtils;
window.SecurityUtils = SecurityUtils;
window.eventBus = eventBus;
