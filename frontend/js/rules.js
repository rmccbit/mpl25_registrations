// ================= Rules Page Module =================
class RulesPageManager {
  constructor() {
    this.currentSection = 'general';
    this.init();
  }

  init() {
    this.setupEventListeners();
    this.showSection(this.currentSection);
  }

  setupEventListeners() {
    // Rules navigation buttons
    const navButtons = document.querySelectorAll('.rules-nav-btn');
    navButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const section = btn.dataset.section;
        this.showSection(section);
        this.updateNavButtons(btn);
      });
    });

    // Admin login buttons
    const adminLoginBtn = document.getElementById('adminLoginBtn');
    const adminLoginFooter = document.getElementById('adminLoginFooter');
    
    if (adminLoginBtn) {
      adminLoginBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.showAdminLoginModal();
      });
    }

    if (adminLoginFooter) {
      adminLoginFooter.addEventListener('click', (e) => {
        e.preventDefault();
        this.showAdminLoginModal();
      });
    }
  }

  showSection(sectionId) {
    // Hide all sections
    const sections = document.querySelectorAll('.rules-section');
    sections.forEach(section => {
      section.classList.remove('active');
    });

    // Show selected section
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
      targetSection.classList.add('active');
      this.currentSection = sectionId;
    }
  }

  updateNavButtons(activeBtn) {
    // Remove active class from all buttons
    const navButtons = document.querySelectorAll('.rules-nav-btn');
    navButtons.forEach(btn => {
      btn.classList.remove('active');
    });

    // Add active class to clicked button
    activeBtn.classList.add('active');
  }

  showAdminLoginModal() {
    // Create a simple admin login modal
    const modal = document.createElement('div');
    modal.className = 'modal show';
    modal.innerHTML = `
      <div class="modal-content">
        <div class="modal-header">
          <div class="modal-title">
            <i class="fas fa-shield-alt"></i>
            <span>Admin Login</span>
          </div>
          <button class="close-btn" id="closeAdminLoginModal">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <form id="adminLoginForm">
            <div class="form-group">
              <label for="adminUsername">Username or Email</label>
              <input type="text" id="adminUsername" placeholder="Enter your admin credentials" required>
            </div>
            <div class="form-group">
              <label for="adminPassword">Password</label>
              <input type="password" id="adminPassword" placeholder="Enter your password" required>
            </div>
            <div class="form-actions">
              <button type="submit" class="btn btn-primary">Login as Admin</button>
            </div>
          </form>
          <div class="admin-note">
            <i class="fas fa-info-circle"></i>
            <p>Admin access is required for team management and tournament administration.</p>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(modal);
    document.body.style.overflow = 'hidden';

    // Setup form submission
    const form = modal.querySelector('#adminLoginForm');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      await this.handleAdminLogin(modal);
    });

    // Setup close button
    const closeBtn = modal.querySelector('#closeAdminLoginModal');
    closeBtn.addEventListener('click', () => {
      this.hideAdminLoginModal(modal);
    });

    // Close on backdrop click
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        this.hideAdminLoginModal(modal);
      }
    });
  }

  hideAdminLoginModal(modal) {
    if (modal) {
      modal.remove();
      document.body.style.overflow = '';
    }
  }

  async handleAdminLogin(modal) {
    const username = modal.querySelector('#adminUsername').value;
    const password = modal.querySelector('#adminPassword').value;

    if (!username || !password) {
      Utils.showToast('Please enter both username and password', 'error', 'Validation Error');
      return;
    }

    try {
      const success = await Auth.login(username, password);
      
      if (success) {
        // Check if user has admin or mentor role
        if (Auth.hasAnyRole(['admin', 'mentor'])) {
          this.hideAdminLoginModal(modal);
          Utils.showToast('Welcome to the admin panel!', 'success', 'Login Successful');
          
          // Redirect to teams page for management
          setTimeout(() => {
            window.location.href = 'teams.html';
          }, 1000);
        } else {
          Auth.logout();
          Utils.showToast('Access denied. Admin privileges required.', 'error', 'Access Denied');
        }
      }
    } catch (error) {
      console.error('Admin login error:', error);
      Utils.showToast('Login failed. Please check your credentials.', 'error', 'Login Error');
    }
  }
}

// Initialize Rules Page Manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  // Only initialize if we're on the rules page
  if (document.getElementById('rulesPage')) {
    window.rulesManager = new RulesPageManager();
  }
});
