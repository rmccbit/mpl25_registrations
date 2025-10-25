// ================= Teams Module =================
class TeamsManager {
  constructor() {
    this.teams = [];
    this.filteredTeams = [];
    this.currentTeam = null;
    this.selectedLogo = null;
    this.editingPlayerIndex = -1;
    this.init();
  }

  async init() {
    // Load teams for public viewing (no authentication required)
    await this.loadTeams();
    this.setupEventListeners();
    this.renderTeams();
    this.updateUIForAuthState();
    
    // Check if a team was selected from dashboard
    const selectedTeam = sessionStorage.getItem('selectedTeam');
    if (selectedTeam) {
      this.currentTeam = JSON.parse(selectedTeam);
      this.showTeamModal();
      sessionStorage.removeItem('selectedTeam');
    }
  }

  async loadTeams() {
    try {
      Utils.showLoading();
      this.teams = await API.getTeams();
      this.filteredTeams = [...this.teams];
    } catch (error) {
      Utils.handleError(error, 'loading teams');
    } finally {
      Utils.hideLoading();
    }
  }

  renderTeams() {
    const container = document.getElementById('teamList');
    if (!container) return;

    if (this.filteredTeams.length === 0) {
      container.innerHTML = `
        <div class="text-center" style="grid-column: 1 / -1; padding: 3rem; color: var(--text-muted);">
          <i class="fas fa-users" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.5;"></i>
          <h3>No teams found</h3>
          <p>${this.teams.length === 0 ? 'Create your first team to get started!' : 'Try adjusting your search criteria.'}</p>
        </div>
      `;
      return;
    }

    container.innerHTML = this.filteredTeams.map((team, index) => {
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
        this.showTeamDetails(this.filteredTeams[index]);
      });
    });
  }

  showTeamDetails(team) {
    this.currentTeam = team;
    this.populateTeamModal();
    Utils.showModal('teamModal');
  }

  populateTeamModal() {
    if (!this.currentTeam) return;

    const logo = this.currentTeam.logo || Utils.getRandomLogo();
    
    // Update modal content
    Utils.setElementText('teamModalTitle', this.currentTeam.name);
    Utils.setElementText('teamName', this.currentTeam.name);
    Utils.setElementText('teamCreatedBy', `Created by: ${this.currentTeam.createdBy?.username || 'Unknown'}`);
    Utils.setElementText('teamCreatedAt', `Created: ${Utils.formatDate(this.currentTeam.createdAt)}`);
    Utils.setElementText('playerCount', this.currentTeam.players ? this.currentTeam.players.length : 0);
    Utils.setElementText('availableSlots', 10 - (this.currentTeam.players ? this.currentTeam.players.length : 0));

    // Update logo
    const logoElement = document.getElementById('teamLogo');
    if (logoElement) {
      logoElement.innerHTML = `<img src="${logo.logo}" alt="${logo.name}" style="width: 60px; height: 60px; object-fit: contain;">`;
    }

    // Render players
    this.renderPlayers();

    // Show/hide action buttons based on permissions
    const addPlayerBtn = document.getElementById('addPlayerBtn');
    const editTeamBtn = document.getElementById('editTeamBtn');
    const deleteTeamBtn = document.getElementById('deleteTeamBtn');

    if (addPlayerBtn) addPlayerBtn.style.display = Auth.canCreateTeams() ? 'inline-flex' : 'none';
    if (editTeamBtn) editTeamBtn.style.display = Auth.canCreateTeams() ? 'inline-flex' : 'none';
    if (deleteTeamBtn) deleteTeamBtn.style.display = Auth.isAdmin() ? 'inline-flex' : 'none';
  }

  renderPlayers() {
    const container = document.getElementById('playersContainer');
    if (!container) return;

    if (!this.currentTeam.players || this.currentTeam.players.length === 0) {
      container.innerHTML = `
        <div class="text-center" style="padding: 2rem; color: var(--text-muted);">
          <i class="fas fa-user-plus" style="font-size: 2rem; margin-bottom: 1rem; opacity: 0.5;"></i>
          <p>No players added yet</p>
          ${Auth.canCreateTeams() ? '<p>Click "Add Player" to get started</p>' : ''}
        </div>
      `;
      return;
    }

    container.innerHTML = this.currentTeam.players.map((player, index) => {
      const playerName = player.name && player.name.trim() ? player.name : `Player ${index + 1}`;
      
      return `
        <div class="player-card fade-in" style="animation-delay: ${index * 0.1}s">
          <div class="player-header">
            <div class="player-avatar">
              <i class="fas fa-user"></i>
            </div>
            <div class="player-info">
              <h4>${playerName}</h4>
              <p>${player.roll || 'No roll number'}</p>
            </div>
            <div class="player-actions">
              ${Auth.canCreateTeams() ? `
                <button class="btn btn-outline btn-sm edit-player-btn" data-index="${index}">
                  <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-danger btn-sm delete-player-btn" data-index="${index}">
                  <i class="fas fa-trash"></i>
                </button>
              ` : ''}
            </div>
          </div>
          <div class="player-details">
            <div class="detail-row">
              <span class="detail-label">Phone:</span>
              <span class="detail-value">${player.phone || 'Not provided'}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Department:</span>
              <span class="detail-value">${player.department || 'Not provided'}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Section:</span>
              <span class="detail-value">${player.section || 'Not provided'}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Year:</span>
              <span class="detail-value">${player.year || 'Not provided'}</span>
            </div>
          </div>
        </div>
      `;
    }).join('');

    // Add event listeners for player actions
    container.querySelectorAll('.edit-player-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const index = parseInt(btn.dataset.index);
        this.editPlayer(index);
      });
    });

    container.querySelectorAll('.delete-player-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const index = parseInt(btn.dataset.index);
        this.deletePlayer(index);
      });
    });
  }

  async createTeam(teamData) {
    try {
      Utils.showLoading();
      const newTeam = await API.createTeam(teamData);
      this.teams.unshift(newTeam);
      this.filteredTeams = [...this.teams];
      this.renderTeams();
      Utils.showToast('Team created successfully!', 'success', 'Success');
      return newTeam;
    } catch (error) {
      Utils.handleError(error, 'creating team');
      throw error;
    } finally {
      Utils.hideLoading();
    }
  }

  async updateTeam(teamId, teamData) {
    try {
      Utils.showLoading();
      const updatedTeam = await API.updateTeam(teamId, teamData);
      
      const index = this.teams.findIndex(t => t._id === teamId);
      if (index !== -1) {
        this.teams[index] = updatedTeam;
        this.filteredTeams = [...this.teams];
        this.renderTeams();
      }
      
      if (this.currentTeam && this.currentTeam._id === teamId) {
        this.currentTeam = updatedTeam;
        this.populateTeamModal();
      }
      
      Utils.showToast('Team updated successfully!', 'success', 'Success');
      return updatedTeam;
    } catch (error) {
      Utils.handleError(error, 'updating team');
      throw error;
    } finally {
      Utils.hideLoading();
    }
  }

  async deleteTeam(teamId) {
    try {
      Utils.showLoading();
      await API.deleteTeam(teamId);
      
      this.teams = this.teams.filter(t => t._id !== teamId);
      this.filteredTeams = [...this.teams];
      this.renderTeams();
      
      if (this.currentTeam && this.currentTeam._id === teamId) {
        Utils.hideModal('teamModal');
        this.currentTeam = null;
      }
      
      Utils.showToast('Team deleted successfully!', 'success', 'Success');
    } catch (error) {
      Utils.handleError(error, 'deleting team');
      throw error;
    } finally {
      Utils.hideLoading();
    }
  }

  async addPlayer(playerData) {
    if (!this.currentTeam) return;

    const playerCount = this.currentTeam.players ? this.currentTeam.players.length : 0;
    if (playerCount >= 10) {
      Utils.showToast('Maximum 10 players per team', 'warning', 'Limit Reached');
      return;
    }

    try {
      const updatedPlayers = [...(this.currentTeam.players || []), playerData];
      await this.updateTeam(this.currentTeam._id, { ...this.currentTeam, players: updatedPlayers });
      this.currentTeam.players = updatedPlayers;
      this.renderPlayers();
    } catch (error) {
      Utils.handleError(error, 'adding player');
    }
  }

  async editPlayer(index) {
    if (!this.currentTeam || !this.currentTeam.players) return;

    this.editingPlayerIndex = index;
    const player = this.currentTeam.players[index];
    
    // Populate form
    document.getElementById('playerName').value = player.name || '';
    document.getElementById('playerPhone').value = player.phone || '';
    document.getElementById('playerRoll').value = player.roll || '';
    document.getElementById('playerYear').value = player.year || '';
    document.getElementById('playerDepartment').value = player.department || '';
    document.getElementById('playerSection').value = player.section || '';
    
    Utils.setElementText('playerFormTitle', 'Edit Player');
    Utils.showModal('playerFormModal');
  }

  async savePlayer(playerData) {
    if (!this.currentTeam) return;

    try {
      const updatedPlayers = [...this.currentTeam.players];
      
      if (this.editingPlayerIndex >= 0) {
        // Edit existing player
        updatedPlayers[this.editingPlayerIndex] = playerData;
      } else {
        // Add new player
        updatedPlayers.push(playerData);
      }
      
      await this.updateTeam(this.currentTeam._id, { ...this.currentTeam, players: updatedPlayers });
      this.currentTeam.players = updatedPlayers;
      this.renderPlayers();
      
      Utils.hideModal('playerFormModal');
      this.editingPlayerIndex = -1;
    } catch (error) {
      Utils.handleError(error, 'saving player');
    }
  }

  async deletePlayer(index) {
    if (!this.currentTeam || !this.currentTeam.players) return;

    const player = this.currentTeam.players[index];
    const playerName = player.name || `Player ${index + 1}`;

    Utils.showConfirmModal(
      'Delete Player',
      `Are you sure you want to delete ${playerName}?`,
      async () => {
        try {
          const updatedPlayers = this.currentTeam.players.filter((_, i) => i !== index);
          await this.updateTeam(this.currentTeam._id, { ...this.currentTeam, players: updatedPlayers });
          this.currentTeam.players = updatedPlayers;
          this.renderPlayers();
        } catch (error) {
          Utils.handleError(error, 'deleting player');
        }
      }
    );
  }

  updateUIForAuthState() {
    const createTeamBtn = document.getElementById('createTeamBtn');
    const adminLoginBtn = document.getElementById('adminLoginBtn');
    const logoutBtn = document.getElementById('logoutBtn');

    if (Auth.isAuthenticated() && Auth.canCreateTeams()) {
      // User is authenticated and can create teams
      if (createTeamBtn) createTeamBtn.classList.remove('hidden');
      if (adminLoginBtn) adminLoginBtn.classList.add('hidden');
      if (logoutBtn) logoutBtn.classList.remove('hidden');
    } else {
      // User is not authenticated or cannot create teams
      if (createTeamBtn) createTeamBtn.classList.add('hidden');
      if (adminLoginBtn) adminLoginBtn.classList.remove('hidden');
      if (logoutBtn) logoutBtn.classList.add('hidden');
    }
  }

  setupEventListeners() {
    // Search functionality
    const searchInput = document.getElementById('searchTeams');
    if (searchInput) {
      searchInput.addEventListener('input', Utils.debounce((e) => {
        const searchTerm = e.target.value.toLowerCase();
        this.filteredTeams = this.teams.filter(team => 
          team.name.toLowerCase().includes(searchTerm) ||
          (team.createdBy?.username && team.createdBy.username.toLowerCase().includes(searchTerm))
        );
        this.renderTeams();
      }, 300));
    }

    // Create team button
    const createTeamBtn = document.getElementById('createTeamBtn');
    if (createTeamBtn) {
      createTeamBtn.addEventListener('click', () => {
        if (Auth.isAuthenticated() && Auth.canCreateTeams()) {
          this.showCreateTeamModal();
        } else {
          this.showAdminLoginModal();
        }
      });
    }

    // Admin login button
    const adminLoginBtn = document.getElementById('adminLoginBtn');
    if (adminLoginBtn) {
      adminLoginBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.showAdminLoginModal();
      });
    }

    // Logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        Auth.logout();
        this.updateUIForAuthState();
        this.renderTeams(); // Re-render to update team cards
      });
    }

    // Team form
    const teamForm = document.getElementById('teamForm');
    if (teamForm) {
      teamForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        await this.handleTeamFormSubmit();
      });
    }

    // Player form
    const playerForm = document.getElementById('playerForm');
    if (playerForm) {
      playerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        await this.handlePlayerFormSubmit();
      });
    }

    // Add player button
    const addPlayerBtn = document.getElementById('addPlayerBtn');
    if (addPlayerBtn) {
      addPlayerBtn.addEventListener('click', () => {
        this.showAddPlayerModal();
      });
    }

    // Edit team button
    const editTeamBtn = document.getElementById('editTeamBtn');
    if (editTeamBtn) {
      editTeamBtn.addEventListener('click', () => {
        this.showEditTeamModal();
      });
    }

    // Delete team button
    const deleteTeamBtn = document.getElementById('deleteTeamBtn');
    if (deleteTeamBtn) {
      deleteTeamBtn.addEventListener('click', () => {
        this.showDeleteTeamConfirmation();
      });
    }

    // Modal close buttons
    this.setupModalCloseButtons();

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

  setupModalCloseButtons() {
    const closeButtons = [
      { id: 'closeTeamModal', action: () => Utils.hideModal('teamModal') },
      { id: 'closeTeamFormModal', action: () => Utils.hideModal('teamFormModal') },
      { id: 'closePlayerFormModal', action: () => Utils.hideModal('playerFormModal') },
      { id: 'closeConfirmModal', action: () => Utils.hideModal('confirmModal') },
      { id: 'cancelTeamForm', action: () => Utils.hideModal('teamFormModal') },
      { id: 'cancelPlayerForm', action: () => Utils.hideModal('playerFormModal') },
      { id: 'cancelConfirm', action: () => Utils.hideModal('confirmModal') }
    ];

    closeButtons.forEach(({ id, action }) => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.addEventListener('click', action);
      }
    });
  }

  showCreateTeamModal() {
    this.selectedLogo = null;
    document.getElementById('teamNameInput').value = '';
    Utils.setElementText('teamFormTitle', 'Create New Team');
    Utils.setElementText('saveTeamBtn', 'Create Team');
    
    Utils.generateLogoGrid('logoGrid', (logo) => {
      this.selectedLogo = logo;
    });
    
    Utils.showModal('teamFormModal');
  }

  showEditTeamModal() {
    if (!this.currentTeam) return;

    this.selectedLogo = this.currentTeam.logo || Utils.getRandomLogo();
    document.getElementById('teamNameInput').value = this.currentTeam.name;
    Utils.setElementText('teamFormTitle', 'Edit Team');
    Utils.setElementText('saveTeamBtn', 'Update Team');
    
    Utils.generateLogoGrid('logoGrid', (logo) => {
      this.selectedLogo = logo;
    });
    
    Utils.showModal('teamFormModal');
  }

  showAddPlayerModal() {
    this.editingPlayerIndex = -1;
    this.clearPlayerForm();
    Utils.setElementText('playerFormTitle', 'Add Player');
    Utils.showModal('playerFormModal');
  }

  clearPlayerForm() {
    document.getElementById('playerName').value = '';
    document.getElementById('playerPhone').value = '';
    document.getElementById('playerRoll').value = '';
    document.getElementById('playerYear').value = '';
    document.getElementById('playerDepartment').value = '';
    document.getElementById('playerSection').value = '';
  }

  async handleTeamFormSubmit() {
    const teamName = document.getElementById('teamNameInput').value.trim();
    
    if (!teamName) {
      Utils.showToast('Please enter a team name!', 'error', 'Validation Error');
      return;
    }

    if (!this.selectedLogo) {
      this.selectedLogo = Utils.getRandomLogo();
    }

    const teamData = {
      name: teamName,
      players: [],
      logo: this.selectedLogo
    };

    try {
      if (this.currentTeam) {
        // Edit existing team
        await this.updateTeam(this.currentTeam._id, { ...this.currentTeam, ...teamData });
      } else {
        // Create new team
        await this.createTeam(teamData);
      }
      
      Utils.hideModal('teamFormModal');
    } catch (error) {
      // Error already handled in createTeam/updateTeam
    }
  }

  async handlePlayerFormSubmit() {
    const playerData = {
      name: document.getElementById('playerName').value.trim(),
      phone: document.getElementById('playerPhone').value.trim(),
      roll: document.getElementById('playerRoll').value.trim(),
      year: document.getElementById('playerYear').value.trim(),
      department: document.getElementById('playerDepartment').value.trim(),
      section: document.getElementById('playerSection').value.trim()
    };

    if (!playerData.name) {
      Utils.showToast('Please enter a player name!', 'error', 'Validation Error');
      return;
    }

    await this.savePlayer(playerData);
  }

  showDeleteTeamConfirmation() {
    if (!this.currentTeam) return;

    Utils.showConfirmModal(
      'Delete Team',
      `Are you sure you want to delete "${this.currentTeam.name}"? This action cannot be undone.`,
      async () => {
        await this.deleteTeam(this.currentTeam._id);
      }
    );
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
          this.updateUIForAuthState();
          Utils.showToast('Welcome to the admin panel!', 'success', 'Login Successful');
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

// Initialize Teams Manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  // Only initialize if we're on the teams page
  if (document.getElementById('teamsPage')) {
    window.teamsManager = new TeamsManager();
  }
});
