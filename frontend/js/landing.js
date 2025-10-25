// ================= Landing Page Module =================
class LandingPageManager {
  constructor() {
    this.teams = [];
    this.init();
  }

  async init() {
    await this.loadTeams();
    this.setupEventListeners();
    this.renderStats();
    this.renderFeaturedTeams();
  }

  async loadTeams() {
    try {
      this.teams = await API.getTeams();
    } catch (error) {
      console.error('Error loading teams:', error);
      this.teams = [];
    }
  }

  renderStats() {
    const totalTeams = this.teams.length;
    const totalPlayers = this.teams.reduce((sum, team) => sum + (team.players ? team.players.length : 0), 0);

    Utils.setElementText('totalTeams', totalTeams);
    Utils.setElementText('totalPlayers', totalPlayers);
  }

  renderFeaturedTeams() {
    const container = document.getElementById('featuredTeams');
    if (!container) return;

    // Show first 6 teams as featured
    const featuredTeams = this.teams.slice(0, 6);

    if (featuredTeams.length === 0) {
      container.innerHTML = `
        <div class="text-center" style="grid-column: 1 / -1; padding: 3rem; color: var(--text-muted);">
          <i class="fas fa-users" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.5;"></i>
          <h3>No teams registered yet</h3>
          <p>Teams will appear here once they are registered for the tournament.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = featuredTeams.map((team, index) => {
      const playerCount = team.players ? team.players.length : 0;
      const logo = team.logo || Utils.getRandomLogo();
      
      return `
        <div class="team-card fade-in" style="animation-delay: ${index * 0.1}s">
          <div class="team-header">
            <div class="team-logo" style="background: linear-gradient(135deg, ${logo.color}, ${logo.color}80);">
              <img src="${logo.logo}" alt="${logo.name}" style="width: 40px; height: 40px; object-fit: contain;">
            </div>
            <div class="team-info">
              <h3 class="team-name">${team.name}</h3>
              <p style="color: var(--text-muted); font-size: 0.875rem; margin: 0;">
                Created by ${team.createdBy?.username || 'Unknown'}
              </p>
            </div>
            <span class="team-count">${playerCount}/10</span>
          </div>
          <div class="team-info">
            <div class="team-info-item">
              <span class="label">Players:</span>
              <span class="value">${playerCount}</span>
            </div>
            <div class="team-info-item">
              <span class="label">Available:</span>
              <span class="value">${10 - playerCount}</span>
            </div>
            <div class="team-info-item">
              <span class="label">Created:</span>
              <span class="value">${Utils.formatRelativeTime(team.createdAt)}</span>
            </div>
          </div>
        </div>
      `;
    }).join('');

    // Add click handlers
    container.querySelectorAll('.team-card').forEach((card, index) => {
      card.addEventListener('click', () => {
        // Store team data and redirect to teams page
        sessionStorage.setItem('selectedTeam', JSON.stringify(featuredTeams[index]));
        window.location.href = 'teams.html';
      });
    });
  }

  setupEventListeners() {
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

    // Admin login form
    const adminLoginForm = document.getElementById('adminLoginForm');
    if (adminLoginForm) {
      adminLoginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        await this.handleAdminLogin();
      });
    }

    // Close admin login modal
    const closeAdminLoginModal = document.getElementById('closeAdminLoginModal');
    if (closeAdminLoginModal) {
      closeAdminLoginModal.addEventListener('click', () => {
        this.hideAdminLoginModal();
      });
    }

    // Close modal on backdrop click
    const adminLoginModal = document.getElementById('adminLoginModal');
    if (adminLoginModal) {
      adminLoginModal.addEventListener('click', (e) => {
        if (e.target === adminLoginModal) {
          this.hideAdminLoginModal();
        }
      });
    }
  }

  showAdminLoginModal() {
    const modal = document.getElementById('adminLoginModal');
    if (modal) {
      modal.classList.add('show');
      document.body.style.overflow = 'hidden';
    }
  }

  hideAdminLoginModal() {
    const modal = document.getElementById('adminLoginModal');
    if (modal) {
      modal.classList.remove('show');
      document.body.style.overflow = '';
    }
  }

  async handleAdminLogin() {
    const username = document.getElementById('adminUsername').value;
    const password = document.getElementById('adminPassword').value;

    if (!username || !password) {
      Utils.showToast('Please enter both username and password', 'error', 'Validation Error');
      return;
    }

    try {
      const success = await Auth.login(username, password);
      
      if (success) {
        // Check if user has admin or mentor role
        if (Auth.hasAnyRole(['admin', 'mentor'])) {
          this.hideAdminLoginModal();
          Utils.showToast('Welcome to the admin panel!', 'success', 'Login Successful');
          
          // Redirect to admin dashboard or teams page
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

// Initialize Landing Page Manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  // Only initialize if we're on the landing page
  if (document.getElementById('hero-section')) {
    window.landingManager = new LandingPageManager();
  }
});
