// ================= Dashboard Module =================
class DashboardManager {
  constructor() {
    this.teams = [];
    this.users = [];
    this.stats = {
      totalTeams: 0,
      totalPlayers: 0,
      avgPlayers: 0,
      totalUsers: 0
    };
    this.init();
  }

  async init() {
    if (!Auth.isAuthenticated()) return;
    
    await this.loadData();
    this.setupEventListeners();
    this.render();
  }

  async loadData() {
    try {
      Utils.showLoading();
      
      // Load teams and users in parallel
      const [teamsData, usersData] = await Promise.all([
        API.getTeams(),
        Auth.isAdmin() ? API.getUsers() : Promise.resolve([])
      ]);

      this.teams = teamsData;
      this.users = usersData;
      
      this.calculateStats();
      
    } catch (error) {
      Utils.handleError(error, 'loading dashboard data');
    } finally {
      Utils.hideLoading();
    }
  }

  calculateStats() {
    this.stats.totalTeams = this.teams.length;
    this.stats.totalPlayers = this.teams.reduce((sum, team) => sum + (team.players ? team.players.length : 0), 0);
    this.stats.avgPlayers = this.stats.totalTeams > 0 ? (this.stats.totalPlayers / this.stats.totalTeams).toFixed(1) : 0;
    this.stats.totalUsers = this.users.length;
  }

  render() {
    this.renderStats();
    this.renderRecentTeams();
    this.updateQuickActions();
  }

  renderStats() {
    const statsElements = {
      'totalTeams': this.stats.totalTeams,
      'totalPlayers': this.stats.totalPlayers,
      'avgPlayers': this.stats.avgPlayers,
      'totalUsers': this.stats.totalUsers
    };

    Object.entries(statsElements).forEach(([id, value]) => {
      Utils.setElementText(id, value);
    });
  }

  renderRecentTeams() {
    const container = document.getElementById('recentTeams');
    if (!container) return;

    // Get recent teams (last 6)
    const recentTeams = this.teams.slice(0, 6);

    if (recentTeams.length === 0) {
      container.innerHTML = `
        <div class="text-center" style="grid-column: 1 / -1; padding: 3rem; color: var(--text-muted);">
          <i class="fas fa-users" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.5;"></i>
          <h3>No teams yet</h3>
          <p>Create your first team to get started!</p>
        </div>
      `;
      return;
    }

    container.innerHTML = recentTeams.map((team, index) => {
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
          </div>
        </div>
      `;
    }).join('');

    // Add click handlers to team cards
    container.querySelectorAll('.team-card').forEach((card, index) => {
      card.addEventListener('click', () => {
        this.openTeamDetails(recentTeams[index]);
      });
    });
  }

  updateQuickActions() {
    const createTeamBtn = document.getElementById('createTeamBtn');
    if (createTeamBtn) {
      createTeamBtn.style.display = Auth.canCreateTeams() ? 'block' : 'none';
      
      if (Auth.canCreateTeams()) {
        createTeamBtn.addEventListener('click', (e) => {
          e.preventDefault();
          window.location.href = 'teams.html';
        });
      }
    }
  }

  openTeamDetails(team) {
    // Store team data for teams page
    sessionStorage.setItem('selectedTeam', JSON.stringify(team));
    window.location.href = 'teams.html';
  }

  setupEventListeners() {
    // Refresh data button (if exists)
    const refreshBtn = document.getElementById('refreshBtn');
    if (refreshBtn) {
      refreshBtn.addEventListener('click', () => {
        this.loadData();
      });
    }

    // Quick action cards
    const quickActionCards = document.querySelectorAll('.quick-action-card');
    quickActionCards.forEach(card => {
      card.addEventListener('click', (e) => {
        e.preventDefault();
        const href = card.getAttribute('href');
        if (href) {
          window.location.href = href;
        }
      });
    });
  }

  // Public method to refresh data
  async refresh() {
    await this.loadData();
    this.render();
  }
}

// Initialize Dashboard Manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  // Only initialize if we're on the dashboard page
  if (document.getElementById('dashboardPage')) {
    window.dashboardManager = new DashboardManager();
  }
});
