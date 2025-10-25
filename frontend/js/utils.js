// ================= Utilities Module =================
class Utils {
  // ================= Toast Notifications =================
  static showToast(message, type = 'info', title = '') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const iconMap = {
      success: 'fas fa-check-circle',
      error: 'fas fa-exclamation-circle',
      warning: 'fas fa-exclamation-triangle',
      info: 'fas fa-info-circle'
    };
    
    toast.innerHTML = `
      <i class="toast-icon ${iconMap[type]}"></i>
      <div class="toast-content">
        ${title ? `<div class="toast-title">${title}</div>` : ''}
        <div class="toast-message">${message}</div>
      </div>
      <button class="toast-close" onclick="this.parentElement.remove()">
        <i class="fas fa-times"></i>
      </button>
    `;
    
    container.appendChild(toast);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
      if (toast.parentElement) {
        toast.remove();
      }
    }, 5000);
  }

  // ================= Loading Spinner =================
  static showLoading() {
    const spinner = document.getElementById('loadingSpinner');
    if (spinner) {
      spinner.classList.add('show');
    }
  }

  static hideLoading() {
    const spinner = document.getElementById('loadingSpinner');
    if (spinner) {
      spinner.classList.remove('show');
    }
  }

  // ================= Modal Management =================
  static showModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.add('show');
      document.body.style.overflow = 'hidden';
    }
  }

  static hideModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.remove('show');
      document.body.style.overflow = '';
    }
  }

  static hideAllModals() {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
      modal.classList.remove('show');
    });
    document.body.style.overflow = '';
  }

  // ================= Confirmation Modal =================
  static showConfirmModal(title, message, onConfirm) {
    const titleEl = document.getElementById('confirmTitle');
    const messageEl = document.getElementById('confirmMessage');
    
    if (titleEl) titleEl.textContent = title;
    if (messageEl) messageEl.textContent = message;
    
    const confirmBtn = document.getElementById('confirmAction');
    const cancelBtn = document.getElementById('cancelConfirm');
    
    // Remove existing event listeners
    const newConfirmBtn = confirmBtn.cloneNode(true);
    const newCancelBtn = cancelBtn.cloneNode(true);
    confirmBtn.parentNode.replaceChild(newConfirmBtn, confirmBtn);
    cancelBtn.parentNode.replaceChild(newCancelBtn, cancelBtn);
    
    // Add new event listeners
    newConfirmBtn.addEventListener('click', () => {
      this.hideModal('confirmModal');
      onConfirm();
    });
    
    newCancelBtn.addEventListener('click', () => {
      this.hideModal('confirmModal');
    });
    
    this.showModal('confirmModal');
  }

  // ================= Form Validation =================
  static validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  static validatePassword(password) {
    // At least 6 characters, 1 uppercase, 1 lowercase, 1 number
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{6,}$/;
    return passwordRegex.test(password);
  }

  static validateUsername(username) {
    // 3-50 characters, alphanumeric and underscores only
    const usernameRegex = /^[a-zA-Z0-9_]{3,50}$/;
    return usernameRegex.test(username);
  }

  static validatePhone(phone) {
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    return phoneRegex.test(phone);
  }

  // ================= Data Formatting =================
  static formatDate(dateString) {
    if (!dateString) return 'Unknown';
    
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  static formatRelativeTime(dateString) {
    if (!dateString) return 'Never';
    
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)} days ago`;
    
    return this.formatDate(dateString);
  }

  static capitalizeFirst(str) {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  }

  static truncateText(text, maxLength = 50) {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  }

  // ================= Search and Filter =================
  static searchItems(items, searchTerm, fields) {
    if (!searchTerm) return items;
    
    const term = searchTerm.toLowerCase();
    return items.filter(item => {
      return fields.some(field => {
        const value = this.getNestedValue(item, field);
        return value && value.toString().toLowerCase().includes(term);
      });
    });
  }

  static getNestedValue(obj, path) {
    return path.split('.').reduce((current, key) => {
      return current && current[key] !== undefined ? current[key] : null;
    }, obj);
  }

  static filterItems(items, filters) {
    return items.filter(item => {
      return Object.entries(filters).every(([key, value]) => {
        if (!value) return true;
        const itemValue = this.getNestedValue(item, key);
        return itemValue && itemValue.toString().toLowerCase().includes(value.toLowerCase());
      });
    });
  }

  // ================= Team Logos =================
  static getTeamLogos() {
    return [
      { 
        name: 'Mumbai Indians', 
        logo: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRrMQnAl15-YSNZnm1-fRxooKvAJCDNZq9fbQ&s',
        color: '#004ba0' 
      },
      { 
        name: 'Chennai Super Kings', 
        logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/2/2b/Chennai_Super_Kings_Logo.svg/1200px-Chennai_Super_Kings_Logo.svg.png',
        color: '#ffff00' 
      },
      { 
        name: 'Royal Challengers Bangalore', 
        logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/d/d4/Royal_Challengers_Bengaluru_Logo.svg/843px-Royal_Challengers_Bengaluru_Logo.svg.png',
        color: '#d2001a' 
      },
      { 
        name: 'Kolkata Knight Riders', 
        logo: 'https://upload.wikimedia.org/wikipedia/en/4/4c/Kolkata_Knight_Riders_Logo.svg',
        color: '#3a225d' 
      },
      { 
        name: 'Delhi Capitals', 
        logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/2/2f/Delhi_Capitals.svg/1200px-Delhi_Capitals.svg.png',
        color: '#004c93' 
      },
      { 
        name: 'Sunrisers Hyderabad', 
        logo: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSL4KJfIuQm6oZwLEOG_nOWTNiiJO_JW8WREg&s',
        color: '#fb643e' 
      },
      { 
        name: 'Rajasthan Royals', 
        logo: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTT3uUBM0CtXJA1lToa4RO4b6FWTY8LbGTDT7d1K5YeIK_BWS4n72WbNic0H8MQBzqnwmo&usqp=CAU',
        color: '#254aa5' 
      },
      { 
        name: 'Punjab Kings', 
        logo: 'https://upload.wikimedia.org/wikipedia/en/d/d4/Punjab_Kings_Logo.svg',
        color: '#dd1f2f' 
      },
      { 
        name: 'Lucknow Super Giants', 
        logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/a/a9/Lucknow_Super_Giants_IPL_Logo.svg/1200px-Lucknow_Super_Giants_IPL_Logo.svg.png',
        color: '#46c5f2' 
      },
      { 
        name: 'Gujarat Titans', 
        logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/0/09/Gujarat_Titans_Logo.svg/1200px-Gujarat_Titans_Logo.svg.png',
        color: '#0f4c75' 
      }
    ];
  }

  static getRandomLogo() {
    const logos = this.getTeamLogos();
    return logos[Math.floor(Math.random() * logos.length)];
  }

  static generateLogoGrid(containerId, onSelect) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = '';
    const logos = this.getTeamLogos();

    logos.forEach(logo => {
      const logoOption = document.createElement('div');
      logoOption.className = 'logo-option';
      logoOption.innerHTML = `
        <div class="logo-image-container">
          <img src="${logo.logo}" alt="${logo.name}" style="width: 40px; height: 40px; object-fit: contain;">
        </div>
        <span>${logo.name}</span>
      `;
      
      logoOption.addEventListener('click', () => {
        // Remove selected class from all options
        container.querySelectorAll('.logo-option').forEach(opt => opt.classList.remove('selected'));
        // Add selected class to clicked option
        logoOption.classList.add('selected');
        if (onSelect) onSelect(logo);
      });
      
      container.appendChild(logoOption);
    });
  }

  // ================= Error Handling =================
  static handleError(error, context = '') {
    console.error(`Error ${context}:`, error);
    
    let message = 'An unexpected error occurred';
    if (error.message) {
      message = error.message;
    } else if (typeof error === 'string') {
      message = error;
    }

    this.showToast(message, 'error', 'Error');
  }

  static async handleAsyncError(asyncFn, context = '') {
    try {
      return await asyncFn();
    } catch (error) {
      this.handleError(error, context);
      throw error;
    }
  }

  // ================= DOM Utilities =================
  static createElement(tag, className = '', innerHTML = '') {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (innerHTML) element.innerHTML = innerHTML;
    return element;
  }

  static clearElement(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
      element.innerHTML = '';
    }
  }

  static setElementText(elementId, text) {
    const element = document.getElementById(elementId);
    if (element) {
      element.textContent = text;
    }
  }

  static setElementHTML(elementId, html) {
    const element = document.getElementById(elementId);
    if (element) {
      element.innerHTML = html;
    }
  }

  // ================= Local Storage =================
  static setStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('Error saving to localStorage:', error);
    }
  }

  static getStorage(key, defaultValue = null) {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
      console.error('Error reading from localStorage:', error);
      return defaultValue;
    }
  }

  static removeStorage(key) {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error('Error removing from localStorage:', error);
    }
  }

  // ================= URL Utilities =================
  static getQueryParam(name) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(name);
  }

  static setQueryParam(name, value) {
    const url = new URL(window.location);
    url.searchParams.set(name, value);
    window.history.replaceState({}, '', url);
  }

  static removeQueryParam(name) {
    const url = new URL(window.location);
    url.searchParams.delete(name);
    window.history.replaceState({}, '', url);
  }

  // ================= Animation Utilities =================
  static fadeIn(element, duration = 300) {
    element.style.opacity = '0';
    element.style.display = 'block';
    
    let start = performance.now();
    
    function animate(time) {
      let progress = (time - start) / duration;
      if (progress > 1) progress = 1;
      
      element.style.opacity = progress;
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    }
    
    requestAnimationFrame(animate);
  }

  static fadeOut(element, duration = 300) {
    let start = performance.now();
    let initialOpacity = parseFloat(getComputedStyle(element).opacity);
    
    function animate(time) {
      let progress = (time - start) / duration;
      if (progress > 1) progress = 1;
      
      element.style.opacity = initialOpacity * (1 - progress);
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        element.style.display = 'none';
      }
    }
    
    requestAnimationFrame(animate);
  }

  // ================= Debounce =================
  static debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  // ================= Throttle =================
  static throttle(func, limit) {
    let inThrottle;
    return function() {
      const args = arguments;
      const context = this;
      if (!inThrottle) {
        func.apply(context, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  }
}

// Export for use in other modules
window.Utils = Utils;
