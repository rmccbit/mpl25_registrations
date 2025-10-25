// ================= Profile Module =================
class ProfileManager {
  constructor() {
    this.user = null;
    this.userTeams = [];
    this.users = []; // For admin
    this.init();
  }

  async init() {
    if (!Auth.isAuthenticated()) return;
    
    this.user = Auth.currentUser;
    await this.loadUserData();
    this.setupEventListeners();
    this.render();
  }

  async loadUserData() {
    try {
      Utils.showLoading();
      
      // Load user's teams
      const teams = await API.getTeams();
      this.userTeams = teams.filter(team => 
        team.createdBy && team.createdBy._id === this.user._id
      );

      // Load all users if admin
      if (Auth.isAdmin()) {
        this.users = await API.getUsers();
      }
    } catch (error) {
      Utils.handleError(error, 'loading profile data');
    } finally {
      Utils.hideLoading();
    }
  }

  render() {
    this.renderProfileInfo();
    this.renderUserTeams();
    this.renderAdminSection();
  }

  renderProfileInfo() {
    if (!this.user) return;

    // Update profile stats
    Utils.setElementText('userTeamsCount', this.userTeams.length);
    Utils.setElementText('userLastLogin', Utils.formatRelativeTime(this.user.lastLogin));
    Utils.setElementText('userMemberSince', Utils.formatDate(this.user.createdAt));

    // Update profile details
    const profileElements = {
      'userFullName': `${this.user.firstName} ${this.user.lastName}`,
      'userRole': Utils.capitalizeFirst(this.user.role),
      'userEmail': this.user.email,
      'userUsername': `@${this.user.username}`,
      'userFirstName': this.user.firstName || 'Not provided',
      'userLastName': this.user.lastName || 'Not provided',
      'userPhone': this.user.phone || 'Not provided',
      'userRollNumber': this.user.rollNumber || 'Not provided',
      'userYear': this.user.year || 'Not provided',
      'userDepartment': this.user.department || 'Not provided',
      'userSection': this.user.section || 'Not provided'
    };

    Object.entries(profileElements).forEach(([id, value]) => {
      Utils.setElementText(id, value);
    });
  }

  renderUserTeams() {
    const container = document.getElementById('userTeams');
    if (!container) return;

    if (this.userTeams.length === 0) {
      container.innerHTML = `
        <div class="text-center" style="padding: 2rem; color: var(--text-muted);">
          <i class="fas fa-users" style="font-size: 2rem; margin-bottom: 1rem; opacity: 0.5;"></i>
          <p>No teams created yet</p>
          ${Auth.canCreateTeams() ? '<p>Create your first team to get started!</p>' : ''}
        </div>
      `;
      return;
    }

    container.innerHTML = this.userTeams.map((team, index) => {
      const playerCount = team.players ? team.players.length : 0;
      const logo = team.logo || Utils.getRandomLogo();
      
      return `
        <div class="team-card fade-in" style="animation-delay: ${index * 0.1}s">
          <div class="team-header">
            <div class="team-logo" style="background: linear-gradient(135deg, ${logo.color}, ${logo.color}80);">
              <img src="${logo.logo}" alt="${logo.name}" style="width: 40px; height: 40px; object-fit: contain;">
            </div>
            <div class="team-info">
              <h4>${team.name}</h4>
              <p style="color: var(--text-muted); font-size: 0.875rem; margin: 0;">
                ${playerCount} players • Created ${Utils.formatRelativeTime(team.createdAt)}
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

    // Add click handlers
    container.querySelectorAll('.team-card').forEach((card, index) => {
      card.addEventListener('click', () => {
        sessionStorage.setItem('selectedTeam', JSON.stringify(this.userTeams[index]));
        window.location.href = 'teams.html';
      });
    });
  }

  renderAdminSection() {
    if (!Auth.isAdmin()) return;

    const adminSection = document.getElementById('adminSection');
    if (adminSection) {
      adminSection.style.display = 'block';
    }
  }

  async updateProfile(profileData) {
    try {
      Utils.showLoading();
      await Auth.updateProfile(profileData);
      this.user = Auth.currentUser;
      this.renderProfileInfo();
    } catch (error) {
      Utils.handleError(error, 'updating profile');
    } finally {
      Utils.hideLoading();
    }
  }

  async changePassword(passwordData) {
    try {
      Utils.showLoading();
      
      // This would need to be implemented in the backend
      const response = await fetch(`${API.baseUrl}/auth/change-password`, {
        method: 'PUT',
        headers: Auth.getAuthHeaders(),
        body: JSON.stringify(passwordData)
      });

      if (response.ok) {
        Utils.showToast('Password changed successfully!', 'success', 'Success');
        Utils.hideModal('changePasswordModal');
        this.clearPasswordForm();
      } else {
        const data = await response.json();
        Utils.showToast(data.message || 'Failed to change password', 'error', 'Error');
      }
    } catch (error) {
      Utils.handleError(error, 'changing password');
    } finally {
      Utils.hideLoading();
    }
  }

  async updateUserRole(userId, newRole) {
    try {
      Utils.showLoading();
      await API.updateUserRole(userId, newRole);
      
      // Update local users array
      const userIndex = this.users.findIndex(u => u._id === userId);
      if (userIndex !== -1) {
        this.users[userIndex].role = newRole;
      }
      
      this.renderUsersTable();
      Utils.showToast('User role updated successfully!', 'success', 'Success');
    } catch (error) {
      Utils.handleError(error, 'updating user role');
    } finally {
      Utils.hideLoading();
    }
  }

  renderUsersTable() {
    const tbody = document.getElementById('usersTableBody');
    if (!tbody) return;

    if (this.users.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" class="text-center" style="padding: 2rem; color: var(--text-muted);">
            <i class="fas fa-users" style="font-size: 2rem; margin-bottom: 1rem; opacity: 0.5;"></i>
            <p>No users found</p>
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = this.users.map((user, index) => {
      return `
        <tr class="fade-in" style="animation-delay: ${index * 0.05}s">
          <td>
            <div class="flex items-center gap-3">
              <div class="user-avatar-small">
                <i class="fas fa-user"></i>
              </div>
              <div>
                <div class="font-medium">${user.firstName} ${user.lastName}</div>
                <div class="text-sm text-muted">@${user.username}</div>
              </div>
            </div>
          </td>
          <td>${user.email}</td>
          <td>
            <span class="role-badge role-${user.role}">${Utils.capitalizeFirst(user.role)}</span>
          </td>
          <td>
            <span class="status-badge status-${user.isActive ? 'active' : 'inactive'}">
              ${user.isActive ? 'Active' : 'Inactive'}
            </span>
          </td>
          <td>${Utils.formatRelativeTime(user.lastLogin)}</td>
          <td>
            <div class="flex gap-2">
              <select class="role-select" data-user-id="${user._id}" data-current-role="${user.role}">
                <option value="player" ${user.role === 'player' ? 'selected' : ''}>Player</option>
                <option value="mentor" ${user.role === 'mentor' ? 'selected' : ''}>Mentor</option>
                <option value="admin" ${user.role === 'admin' ? 'selected' : ''}>Admin</option>
              </select>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    // Add event listeners for role changes
    tbody.querySelectorAll('.role-select').forEach(select => {
      select.addEventListener('change', async (e) => {
        const userId = e.target.dataset.userId;
        const newRole = e.target.value;
        const currentRole = e.target.dataset.currentRole;
        
        if (newRole !== currentRole) {
          await this.updateUserRole(userId, newRole);
          e.target.dataset.currentRole = newRole;
        }
      });
    });
  }

  async connectGoogleSheets() {
    try {
      const response = await API.getGoogleSheetsAuthUrl();
      window.open(response.authUrl, '_blank');
      
      Utils.showToast('Please complete the authentication in the new window', 'info', 'Google Sheets');
    } catch (error) {
      Utils.handleError(error, 'connecting to Google Sheets');
    }
  }

  async exportData() {
    try {
      Utils.showLoading();
      
      // Get all data
      const [teams, users] = await Promise.all([
        API.getTeams(),
        Auth.isAdmin() ? API.getUsers() : Promise.resolve([])
      ]);

      // Create CSV data
      const teamsCSV = this.convertToCSV(teams, 'teams');
      const usersCSV = this.convertToCSV(users, 'users');
      
      // Download files
      this.downloadCSV(teamsCSV, 'teams.csv');
      if (usersCSV) {
        this.downloadCSV(usersCSV, 'users.csv');
      }
      
      Utils.showToast('Data exported successfully!', 'success', 'Export Complete');
    } catch (error) {
      Utils.handleError(error, 'exporting data');
    } finally {
      Utils.hideLoading();
    }
  }

  convertToCSV(data, type) {
    if (!data || data.length === 0) return '';

    let csv = '';
    
    if (type === 'teams') {
      csv = 'Team Name,Players Count,Created By,Created At\n';
      data.forEach(team => {
        csv += `"${team.name}",${team.players ? team.players.length : 0},"${team.createdBy?.username || 'Unknown'}","${Utils.formatDate(team.createdAt)}"\n`;
      });
    } else if (type === 'users') {
      csv = 'Username,Email,First Name,Last Name,Role,Is Active,Last Login\n';
      data.forEach(user => {
        csv += `"${user.username}","${user.email}","${user.firstName}","${user.lastName}","${user.role}","${user.isActive}","${Utils.formatDate(user.lastLogin)}"\n`;
      });
    }
    
    return csv;
  }

  downloadCSV(csv, filename) {
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }

  clearPasswordForm() {
    document.getElementById('currentPassword').value = '';
    document.getElementById('newPassword').value = '';
    document.getElementById('confirmNewPassword').value = '';
  }

  setupEventListeners() {
    // Edit profile button
    const editProfileBtn = document.getElementById('editProfileBtn');
    if (editProfileBtn) {
      editProfileBtn.addEventListener('click', () => {
        this.showEditProfileModal();
      });
    }

    // Profile edit form
    const profileEditForm = document.getElementById('profileEditForm');
    if (profileEditForm) {
      profileEditForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        await this.handleProfileEditSubmit();
      });
    }

    // Change password form
    const changePasswordForm = document.getElementById('changePasswordForm');
    if (changePasswordForm) {
      changePasswordForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        await this.handlePasswordChangeSubmit();
      });
    }

    // Admin buttons
    const manageUsersBtn = document.getElementById('manageUsersBtn');
    if (manageUsersBtn) {
      manageUsersBtn.addEventListener('click', () => {
        this.showUsersModal();
      });
    }

    const googleSheetsBtn = document.getElementById('googleSheetsBtn');
    if (googleSheetsBtn) {
      googleSheetsBtn.addEventListener('click', () => {
        this.showGoogleSheetsModal();
      });
    }

    const exportDataBtn = document.getElementById('exportDataBtn');
    if (exportDataBtn) {
      exportDataBtn.addEventListener('click', () => {
        this.exportData();
      });
    }

    // Modal close buttons
    this.setupModalCloseButtons();
  }

  showEditProfileModal() {
    if (!this.user) return;

    // Populate form
    document.getElementById('editFirstName').value = this.user.firstName || '';
    document.getElementById('editLastName').value = this.user.lastName || '';
    document.getElementById('editPhone').value = this.user.phone || '';
    document.getElementById('editRollNumber').value = this.user.rollNumber || '';
    document.getElementById('editYear').value = this.user.year || '';
    document.getElementById('editDepartment').value = this.user.department || '';
    document.getElementById('editSection').value = this.user.section || '';
    
    Utils.showModal('profileEditModal');
  }

  showUsersModal() {
    this.renderUsersTable();
    Utils.showModal('adminUsersModal');
  }

  showGoogleSheetsModal() {
    Utils.showModal('googleSheetsModal');
  }

  async handleProfileEditSubmit() {
    const profileData = {
      firstName: document.getElementById('editFirstName').value.trim(),
      lastName: document.getElementById('editLastName').value.trim(),
      phone: document.getElementById('editPhone').value.trim(),
      rollNumber: document.getElementById('editRollNumber').value.trim(),
      year: document.getElementById('editYear').value.trim(),
      department: document.getElementById('editDepartment').value.trim(),
      section: document.getElementById('editSection').value.trim()
    };

    if (!profileData.firstName || !profileData.lastName) {
      Utils.showToast('First name and last name are required!', 'error', 'Validation Error');
      return;
    }

    await this.updateProfile(profileData);
    Utils.hideModal('profileEditModal');
  }

  async handlePasswordChangeSubmit() {
    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmNewPassword').value;

    if (!currentPassword || !newPassword || !confirmPassword) {
      Utils.showToast('All password fields are required!', 'error', 'Validation Error');
      return;
    }

    if (newPassword !== confirmPassword) {
      Utils.showToast('New passwords do not match!', 'error', 'Validation Error');
      return;
    }

    if (!Utils.validatePassword(newPassword)) {
      Utils.showToast('Password must be at least 6 characters with uppercase, lowercase, and number!', 'error', 'Validation Error');
      return;
    }

    await this.changePassword({
      currentPassword,
      newPassword
    });
  }

  setupModalCloseButtons() {
    const closeButtons = [
      { id: 'closeProfileEditModal', action: () => Utils.hideModal('profileEditModal') },
      { id: 'closeChangePasswordModal', action: () => Utils.hideModal('changePasswordModal') },
      { id: 'closeAdminUsersModal', action: () => Utils.hideModal('adminUsersModal') },
      { id: 'closeGoogleSheetsModal', action: () => Utils.hideModal('googleSheetsModal') },
      { id: 'cancelProfileEdit', action: () => Utils.hideModal('profileEditModal') },
      { id: 'cancelChangePassword', action: () => Utils.hideModal('changePasswordModal') }
    ];

    closeButtons.forEach(({ id, action }) => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.addEventListener('click', action);
      }
    });
  }
}

// Initialize Profile Manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  // Only initialize if we're on the profile page
  if (document.getElementById('profilePage')) {
    window.profileManager = new ProfileManager();
  }
});
