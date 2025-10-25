// ================= Authentication Module =================
class AuthManager {
  constructor() {
    this.currentUser = null;
    this.token = null;
    this.apiBaseUrl = 'http://localhost:5000';
    this.init();
  }

  init() {
    // Load saved user data
    this.loadUserData();
    
    // Set up event listeners
    this.setupEventListeners();
    
    // Check authentication status
    this.checkAuthStatus();
  }

  loadUserData() {
    const savedUser = localStorage.getItem('currentUser');
    const savedToken = localStorage.getItem('authToken');
    
    if (savedUser && savedToken) {
      try {
        this.currentUser = JSON.parse(savedUser);
        this.token = savedToken;
      } catch (error) {
        console.error('Error loading user data:', error);
        this.clearUserData();
      }
    }
  }

  saveUserData(user, token) {
    this.currentUser = user;
    this.token = token;
    localStorage.setItem('currentUser', JSON.stringify(user));
    localStorage.setItem('authToken', token);
  }

  clearUserData() {
    this.currentUser = null;
    this.token = null;
    localStorage.removeItem('currentUser');
    localStorage.removeItem('authToken');
  }

  async checkAuthStatus() {
    if (!this.token) {
      // Don't show login modal automatically - let users browse publicly
      return false;
    }

    try {
      const response = await fetch(`${this.apiBaseUrl}/auth/profile`, {
        headers: {
          'Authorization': `Bearer ${this.token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        this.currentUser = data.user;
        this.saveUserData(this.currentUser, this.token);
        this.updateUI();
        return true;
      } else {
        this.clearUserData();
        return false;
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      this.clearUserData();
      return false;
    }
  }

  async login(username, password) {
    try {
      const response = await fetch(`${this.apiBaseUrl}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username, password })
      });

      const data = await response.json();

      if (response.ok) {
        this.saveUserData(data.user, data.token);
        this.updateUI();
        this.hideLoginModal();
        Utils.showToast('Login successful!', 'success', 'Welcome');
        return true;
      } else {
        Utils.showToast(data.message || 'Login failed', 'error', 'Login Error');
        return false;
      }
    } catch (error) {
      console.error('Login error:', error);
      Utils.showToast('Connection error. Please try again.', 'error', 'Login Error');
      return false;
    }
  }

  async register(userData) {
    try {
      const response = await fetch(`${this.apiBaseUrl}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(userData)
      });

      const data = await response.json();

      if (response.ok) {
        this.saveUserData(data.user, data.token);
        this.updateUI();
        this.hideSignupModal();
        Utils.showToast('Account created successfully!', 'success', 'Welcome');
        return true;
      } else {
        Utils.showToast(data.message || 'Registration failed', 'error', 'Registration Error');
        return false;
      }
    } catch (error) {
      console.error('Registration error:', error);
      Utils.showToast('Connection error. Please try again.', 'error', 'Registration Error');
      return false;
    }
  }

  async updateProfile(profileData) {
    try {
      const response = await fetch(`${this.apiBaseUrl}/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.token}`
        },
        body: JSON.stringify(profileData)
      });

      const data = await response.json();

      if (response.ok) {
        this.currentUser = data.user;
        this.saveUserData(this.currentUser, this.token);
        Utils.showToast('Profile updated successfully!', 'success', 'Success');
        return true;
      } else {
        Utils.showToast(data.message || 'Update failed', 'error', 'Update Error');
        return false;
      }
    } catch (error) {
      console.error('Profile update error:', error);
      Utils.showToast('Connection error. Please try again.', 'error', 'Update Error');
      return false;
    }
  }

  logout() {
    this.clearUserData();
    this.updateUI();
    Utils.showToast('Logged out successfully', 'info', 'Goodbye');
    
    // Don't redirect - let users continue browsing publicly
  }

  isAuthenticated() {
    return this.currentUser && this.token;
  }

  hasRole(role) {
    return this.currentUser && this.currentUser.role === role;
  }

  hasAnyRole(roles) {
    return this.currentUser && roles.includes(this.currentUser.role);
  }

  canCreateTeams() {
    return this.hasAnyRole(['admin', 'mentor']);
  }

  isAdmin() {
    return this.hasRole('admin');
  }

  getAuthHeaders() {
    return {
      'Authorization': `Bearer ${this.token}`,
      'Content-Type': 'application/json'
    };
  }

  showLoginModal() {
    const modal = document.getElementById('loginModal');
    if (modal) {
      modal.classList.add('show');
      document.body.style.overflow = 'hidden';
    }
  }

  hideLoginModal() {
    const modal = document.getElementById('loginModal');
    if (modal) {
      modal.classList.remove('show');
      document.body.style.overflow = '';
    }
  }

  showSignupModal() {
    const modal = document.getElementById('signupModal');
    if (modal) {
      modal.classList.add('show');
      document.body.style.overflow = 'hidden';
    }
  }

  hideSignupModal() {
    const modal = document.getElementById('signupModal');
    if (modal) {
      modal.classList.remove('show');
      document.body.style.overflow = '';
    }
  }

  updateUI() {
    // Update navigation based on user role
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
      const page = link.dataset.page;
      
      // Hide admin-only features
      if (page === 'admin' && !this.isAdmin()) {
        link.style.display = 'none';
      } else {
        link.style.display = 'flex';
      }
    });

    // Update user info in profile
    if (this.currentUser) {
      const userElements = {
        'userFullName': `${this.currentUser.firstName} ${this.currentUser.lastName}`,
        'userRole': this.currentUser.role.charAt(0).toUpperCase() + this.currentUser.role.slice(1),
        'userEmail': this.currentUser.email,
        'userUsername': `@${this.currentUser.username}`,
        'userFirstName': this.currentUser.firstName || 'Not provided',
        'userLastName': this.currentUser.lastName || 'Not provided',
        'userPhone': this.currentUser.phone || 'Not provided',
        'userRollNumber': this.currentUser.rollNumber || 'Not provided',
        'userYear': this.currentUser.year || 'Not provided',
        'userDepartment': this.currentUser.department || 'Not provided',
        'userSection': this.currentUser.section || 'Not provided'
      };

      Object.entries(userElements).forEach(([id, value]) => {
        const element = document.getElementById(id);
        if (element) {
          element.textContent = value;
        }
      });

      // Show admin section if user is admin
      const adminSection = document.getElementById('adminSection');
      if (adminSection) {
        adminSection.style.display = this.isAdmin() ? 'block' : 'none';
      }
    }
  }

  setupEventListeners() {
    // Login form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
      loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('loginUsername').value;
        const password = document.getElementById('loginPassword').value;
        
        if (username && password) {
          await this.login(username, password);
        }
      });
    }

    // Signup form
    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
      signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const formData = {
          username: document.getElementById('signupUsername').value,
          email: document.getElementById('signupEmail').value,
          password: document.getElementById('signupPassword').value,
          firstName: document.getElementById('signupFirstName').value,
          lastName: document.getElementById('signupLastName').value,
          role: document.getElementById('signupRole').value,
          phone: document.getElementById('signupPhone')?.value || '',
          rollNumber: document.getElementById('signupRollNumber')?.value || '',
          department: document.getElementById('signupDepartment')?.value || '',
          section: document.getElementById('signupSection')?.value || '',
          year: document.getElementById('signupYear')?.value || ''
        };

        const confirmPassword = document.getElementById('signupConfirmPassword').value;
        
        if (formData.password !== confirmPassword) {
          Utils.showToast('Passwords do not match!', 'error', 'Validation Error');
          return;
        }

        if (formData.username && formData.email && formData.password && formData.firstName && formData.lastName && formData.role) {
          await this.register(formData);
        }
      });
    }

    // Modal navigation
    const showSignupBtn = document.getElementById('showSignupModal');
    const showLoginBtn = document.getElementById('showLoginModal');
    
    if (showSignupBtn) {
      showSignupBtn.addEventListener('click', () => {
        this.hideLoginModal();
        this.showSignupModal();
      });
    }

    if (showLoginBtn) {
      showLoginBtn.addEventListener('click', () => {
        this.hideSignupModal();
        this.showLoginModal();
      });
    }

    // Close modals
    const closeButtons = [
      { id: 'closeLoginModal', action: () => this.hideLoginModal() },
      { id: 'closeSignupModal', action: () => this.hideSignupModal() }
    ];

    closeButtons.forEach(({ id, action }) => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.addEventListener('click', action);
      }
    });

    // Logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.logout();
      });
    }

    // Close modals on backdrop click
    const modals = ['loginModal', 'signupModal'];
    modals.forEach(modalId => {
      const modal = document.getElementById(modalId);
      if (modal) {
        modal.addEventListener('click', (e) => {
          if (e.target === modal) {
            if (modalId === 'loginModal') {
              this.hideLoginModal();
            } else if (modalId === 'signupModal') {
              this.hideSignupModal();
            }
          }
        });
      }
    });

    // Close modals on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.hideLoginModal();
        this.hideSignupModal();
      }
    });
  }
}

// Initialize AuthManager
const Auth = new AuthManager();
