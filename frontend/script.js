// ================= Configuration =================
const API_BASE_URL = 'http://localhost:5000';
let isAdmin = false;
let currentUser = null;
let teams = [];
let currentTeam = null;
let filteredTeams = [];
let selectedLogo = null;

// ================= DOM Elements =================
const loginLogoutBtn = document.getElementById('loginLogoutBtn');
const addTeamBtn = document.getElementById('addTeamBtn');
const teamList = document.getElementById('teamList');
const popup = document.getElementById('popup');
const popupTeamName = document.getElementById('popupTeamName');
const closePopup = document.getElementById('closePopup');
const playersContainer = document.getElementById('playersContainer');
const addPlayerBtn = document.getElementById('addPlayerBtn');
const deleteTeamBtn = document.getElementById('deleteTeamBtn');
const searchTeams = document.getElementById('searchTeams');
const loadingSpinner = document.getElementById('loadingSpinner');
const toastContainer = document.getElementById('toastContainer');

// Modal elements
const loginModal = document.getElementById('loginModal');
const signupModal = document.getElementById('signupModal');
const teamModal = document.getElementById('teamModal');
const confirmModal = document.getElementById('confirmModal');

// Stats elements
const totalTeamsEl = document.getElementById('totalTeams');
const totalPlayersEl = document.getElementById('totalPlayers');
const avgPlayersEl = document.getElementById('avgPlayers');
const playerCountEl = document.getElementById('playerCount');

// ================= Utility Functions =================
function showLoading() {
  loadingSpinner.classList.add('show');
}

function hideLoading() {
  loadingSpinner.classList.remove('show');
}

function showToast(message, type = 'info', title = '') {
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
  
  toastContainer.appendChild(toast);
  
  // Auto remove after 5 seconds
  setTimeout(() => {
    if (toast.parentElement) {
      toast.remove();
    }
  }, 5000);
}

// ================= Modal Management =================
function showModal(modalId) {
  console.log('Showing modal:', modalId);
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.add('show');
    document.body.style.overflow = 'hidden';
    console.log('Modal classes:', modal.className);
  } else {
    console.error('Modal not found:', modalId);
  }
}

function hideModal(modalId) {
  console.log('Hiding modal:', modalId);
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove('show');
    document.body.style.overflow = '';
  }
}

function hideAllModals() {
  hideModal('loginModal');
  hideModal('signupModal');
  hideModal('teamModal');
  hideModal('confirmModal');
  hideModal('popup');
  currentTeam = null;
}

// ================= Confirmation Modal =================
function showConfirmModal(title, message, onConfirm) {
  document.getElementById('confirmTitle').textContent = title;
  document.getElementById('confirmMessage').textContent = message;
  
  const confirmBtn = document.getElementById('confirmAction');
  const cancelBtn = document.getElementById('cancelConfirm');
  
  // Remove existing event listeners
  const newConfirmBtn = confirmBtn.cloneNode(true);
  const newCancelBtn = cancelBtn.cloneNode(true);
  confirmBtn.parentNode.replaceChild(newConfirmBtn, confirmBtn);
  cancelBtn.parentNode.replaceChild(newCancelBtn, cancelBtn);
  
  // Add new event listeners
  newConfirmBtn.addEventListener('click', () => {
    hideModal('confirmModal');
    onConfirm();
  });
  
  newCancelBtn.addEventListener('click', () => {
    hideModal('confirmModal');
  });
  
  showModal('confirmModal');
}

// ================= Logo Management =================
const teamLogos = [
  { name: 'Lions', emoji: '🦁', color: '#f59e0b' },
  { name: 'Eagles', emoji: '🦅', color: '#3b82f6' },
  { name: 'Tigers', emoji: '🐅', color: '#ef4444' },
  { name: 'Wolves', emoji: '🐺', color: '#6b7280' },
  { name: 'Sharks', emoji: '🦈', color: '#10b981' },
  { name: 'Falcons', emoji: '🦅', color: '#8b5cf6' },
  { name: 'Panthers', emoji: '🐆', color: '#1f2937' },
  { name: 'Bears', emoji: '🐻', color: '#92400e' },
  { name: 'Hawks', emoji: '🦅', color: '#dc2626' },
  { name: 'Rhinos', emoji: '🦏', color: '#059669' },
  { name: 'Leopards', emoji: '🐆', color: '#7c3aed' },
  { name: 'Cobras', emoji: '🐍', color: '#16a34a' },
  { name: 'Phoenix', emoji: '🔥', color: '#ea580c' },
  { name: 'Dragons', emoji: '🐉', color: '#be185d' },
  { name: 'Thunder', emoji: '⚡', color: '#fbbf24' },
  { name: 'Storm', emoji: '🌪️', color: '#6366f1' }
];

function generateLogoGrid() {
  const logoGrid = document.getElementById('logoGrid');
  if (!logoGrid) return;
  
  logoGrid.innerHTML = '';
  
  teamLogos.forEach((logo, index) => {
    const logoOption = document.createElement('div');
    logoOption.className = 'logo-option';
    logoOption.innerHTML = `
      <div style="font-size: 2rem; color: ${logo.color};">${logo.emoji}</div>
      <span>${logo.name}</span>
    `;
    
    logoOption.addEventListener('click', () => {
      // Remove selected class from all options
      document.querySelectorAll('.logo-option').forEach(opt => opt.classList.remove('selected'));
      // Add selected class to clicked option
      logoOption.classList.add('selected');
      selectedLogo = logo;
    });
    
    logoGrid.appendChild(logoOption);
  });
}

function getRandomLogo() {
  return teamLogos[Math.floor(Math.random() * teamLogos.length)];
}

// ================= Authentication =================
function login(username, password) {
  // Simple authentication - in production, this would be handled by backend
  if (username === 'mathsclub' && password === 'RMC@25') {
    isAdmin = true;
    currentUser = { username, role: 'admin' };
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    updateUI();
    hideModal('loginModal');
    showToast('Logged in as admin', 'success', 'Welcome Admin');
    return true;
  } else {
    showToast('Invalid credentials!', 'error', 'Login Failed');
    return false;
  }
}

function signup(username, password, role) {
  // Simple signup - in production, this would be handled by backend
  if (username && password && role) {
    currentUser = { username, role, isMentor: role === 'mentor' };
    isAdmin = role === 'mentor';
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    updateUI();
    hideModal('signupModal');
    showToast('Account created successfully!', 'success', 'Welcome');
    return true;
  } else {
    showToast('Please fill all fields!', 'error', 'Signup Failed');
    return false;
  }
}

function logout() {
  isAdmin = false;
  currentUser = null;
  localStorage.removeItem('currentUser');
  updateUI();
  showToast('Logged out successfully', 'info', 'Goodbye');
  renderTeams();
}

function updateUI() {
  if (isAdmin) {
    loginLogoutBtn.innerHTML = '<i class="fas fa-sign-out-alt"></i><span>Logout</span>';
    addTeamBtn.style.display = 'inline-flex';
  } else {
    loginLogoutBtn.innerHTML = '<i class="fas fa-sign-in-alt"></i><span>Login</span>';
    addTeamBtn.style.display = 'none';
  }
}

// ================= API Functions =================
async function fetchTeams() {
  try {
    showLoading();
    const response = await fetch(`${API_BASE_URL}/teams`);
    if (!response.ok) throw new Error('Failed to fetch teams');
    teams = await response.json();
    filteredTeams = [...teams];
    renderTeams();
    updateStats();
    hideLoading();
  } catch (error) {
    console.error('Error fetching teams:', error);
    showToast('Failed to load teams. Please check your connection.', 'error', 'Connection Error');
    hideLoading();
  }
}

async function createTeam(teamData) {
  try {
    const response = await fetch(`${API_BASE_URL}/teams`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(teamData),
    });
    
    if (!response.ok) throw new Error('Failed to create team');
    const newTeam = await response.json();
    teams.push(newTeam);
    filteredTeams = [...teams];
    renderTeams();
    updateStats();
    showToast('Team created successfully!', 'success', 'Success');
    return newTeam;
  } catch (error) {
    console.error('Error creating team:', error);
    showToast('Failed to create team. Please try again.', 'error', 'Error');
    throw error;
  }
}

async function updateTeam(teamId, teamData) {
  try {
    const response = await fetch(`${API_BASE_URL}/teams/${teamId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(teamData),
    });
    
    if (!response.ok) throw new Error('Failed to update team');
    const updatedTeam = await response.json();
    
    const index = teams.findIndex(t => t._id === teamId);
    if (index !== -1) {
      teams[index] = updatedTeam;
      filteredTeams = [...teams];
      renderTeams();
      updateStats();
    }
    
    showToast('Team updated successfully!', 'success', 'Success');
    return updatedTeam;
  } catch (error) {
    console.error('Error updating team:', error);
    showToast('Failed to update team. Please try again.', 'error', 'Error');
    throw error;
  }
}

async function deleteTeam(teamId) {
  try {
    const response = await fetch(`${API_BASE_URL}/teams/${teamId}`, {
      method: 'DELETE',
    });
    
    if (!response.ok) throw new Error('Failed to delete team');
    
    teams = teams.filter(t => t._id !== teamId);
    filteredTeams = [...teams];
    renderTeams();
    updateStats();
    showToast('Team deleted successfully!', 'success', 'Success');
  } catch (error) {
    console.error('Error deleting team:', error);
    showToast('Failed to delete team. Please try again.', 'error', 'Error');
    throw error;
  }
}

// ================= Event Listeners =================
// These will be registered in DOMContentLoaded

// ================= Search Functionality =================
// Moved to setupEventListeners function

// ================= Render Functions =================
function renderTeams() {
  teamList.innerHTML = '';
  
  if (filteredTeams.length === 0) {
    teamList.innerHTML = `
      <div class="text-center" style="grid-column: 1 / -1; padding: 3rem; color: var(--text-muted);">
        <i class="fas fa-users" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.5;"></i>
        <h3>No teams found</h3>
        <p>${teams.length === 0 ? 'Create your first team to get started!' : 'Try adjusting your search criteria.'}</p>
      </div>
    `;
    return;
  }
  
  filteredTeams.forEach((team, index) => {
    const teamCard = document.createElement('div');
    teamCard.className = 'team-card fade-in';
    teamCard.style.animationDelay = `${index * 0.1}s`;
    
    const playerCount = team.players ? team.players.length : 0;
    const filledPlayers = team.players ? team.players.filter(p => p.name && p.name.trim()).length : 0;
    const logo = team.logo || getRandomLogo();
    
    teamCard.innerHTML = `
      <div class="team-header">
        <div style="font-size: 2rem; color: ${logo.color}; margin-right: 0.75rem;">${logo.emoji}</div>
        <h3 class="team-name">${team.name}</h3>
        <span class="team-count">${playerCount}/10</span>
      </div>
      <div class="team-info">
        <div class="team-info-item">
          <span class="label">Players:</span>
          <span class="value">${playerCount}</span>
        </div>
        <div class="team-info-item">
          <span class="label">Complete Profiles:</span>
          <span class="value">${filledPlayers}</span>
        </div>
        <div class="team-info-item">
          <span class="label">Available Slots:</span>
          <span class="value">${10 - playerCount}</span>
        </div>
      </div>
    `;
    
    teamCard.addEventListener('click', () => openTeam(team));
    teamList.appendChild(teamCard);
  });
}

function openTeam(team) {
  currentTeam = team;
  showModal('popup');
  popupTeamName.textContent = team.name;
  popupTeamName.style.cursor = isAdmin ? 'pointer' : 'default';
  
  updatePlayerCount();
  renderPlayers();
  
  // Team name editing for admin
  if (isAdmin) {
    popupTeamName.addEventListener('click', editTeamName);
  } else {
    popupTeamName.removeEventListener('click', editTeamName);
  }
  
  addPlayerBtn.style.display = isAdmin ? 'inline-flex' : 'none';
  deleteTeamBtn.style.display = isAdmin ? 'inline-flex' : 'none';
}

function editTeamName() {
  if (!isAdmin) return;
  
  const input = document.createElement('input');
  input.type = 'text';
  input.value = currentTeam.name;
  input.style.cssText = `
    background: transparent;
    border: 2px solid var(--primary-color);
    border-radius: var(--radius-sm);
    padding: 0.5rem;
    font-size: 1.5rem;
    font-weight: 600;
    color: var(--text-primary);
    outline: none;
    width: 100%;
  `;
  
  popupTeamName.innerHTML = '';
  popupTeamName.appendChild(input);
  input.focus();
  input.select();
  
  const saveName = async () => {
    const newName = input.value.trim() || currentTeam.name;
    if (newName !== currentTeam.name) {
      try {
        await updateTeam(currentTeam._id, { ...currentTeam, name: newName });
        currentTeam.name = newName;
        popupTeamName.textContent = newName;
      } catch (error) {
        console.error('Error updating team name:', error);
      }
    } else {
      popupTeamName.textContent = newName;
    }
  };
  
  input.addEventListener('blur', saveName);
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') saveName();
    if (e.key === 'Escape') {
      popupTeamName.textContent = currentTeam.name;
    }
  });
}

function updatePlayerCount() {
  const count = currentTeam.players ? currentTeam.players.length : 0;
  playerCountEl.textContent = `${count}/10`;
}

function renderPlayers() {
  playersContainer.innerHTML = '';
  
  if (!currentTeam.players || currentTeam.players.length === 0) {
    playersContainer.innerHTML = `
      <div class="text-center" style="padding: 2rem; color: var(--text-muted);">
        <i class="fas fa-user-plus" style="font-size: 2rem; margin-bottom: 1rem; opacity: 0.5;"></i>
        <p>No players added yet</p>
        ${isAdmin ? '<p>Click "Add Player" to get started</p>' : ''}
      </div>
    `;
    return;
  }
  
  currentTeam.players.forEach((player, idx) => {
    const playerCard = document.createElement('div');
    playerCard.className = 'player-card fade-in';
    playerCard.style.animationDelay = `${idx * 0.1}s`;
    
    const playerName = player.name && player.name.trim() ? player.name : `Player ${idx + 1}`;
    
    playerCard.innerHTML = `
      <div class="player-header">
        <span class="player-name">${playerName}</span>
        <div class="player-actions">
          ${isAdmin ? `<button class="delete-btn" title="Delete Player">
            <i class="fas fa-trash"></i>
          </button>` : ''}
        </div>
      </div>
      <div class="player-form">
        <div class="form-grid">
          <div class="form-group">
            <label>Name</label>
            <input type="text" value="${player.name || ''}" placeholder="Enter player name">
          </div>
          <div class="form-group">
            <label>Phone Number</label>
            <input type="tel" value="${player.phone || ''}" placeholder="Enter phone number">
          </div>
          <div class="form-group">
            <label>Roll Number</label>
            <input type="text" value="${player.roll || ''}" placeholder="Enter roll number">
          </div>
          <div class="form-group">
            <label>Department</label>
            <input type="text" value="${player.department || ''}" placeholder="Enter department">
          </div>
          <div class="form-group">
            <label>Section</label>
            <input type="text" value="${player.section || ''}" placeholder="Enter section">
          </div>
          <div class="form-group">
            <label>Year</label>
            <input type="text" value="${player.year || ''}" placeholder="Enter year">
          </div>
        </div>
        <div class="form-actions">
          <button class="btn btn-outline btn-sm" onclick="this.closest('.player-form').style.display='none'">
            Cancel
          </button>
          <button class="btn btn-primary btn-sm save-player-btn">
            Save
          </button>
        </div>
      </div>
    `;
    
    const playerHeader = playerCard.querySelector('.player-header');
    const playerForm = playerCard.querySelector('.player-form');
    const saveBtn = playerCard.querySelector('.save-player-btn');
    const deleteBtn = playerCard.querySelector('.delete-btn');
    
    // Toggle form visibility
    playerHeader.addEventListener('click', () => {
      if (isAdmin) {
        playerForm.style.display = playerForm.style.display === 'none' ? 'block' : 'none';
      }
    });
    
    // Save player data
    saveBtn.addEventListener('click', async () => {
      if (!isAdmin) return;
      
      const inputs = playerForm.querySelectorAll('input');
      const updatedPlayer = {
        name: inputs[0].value.trim() || `Player ${idx + 1}`,
        phone: inputs[1].value.trim(),
        roll: inputs[2].value.trim(),
        department: inputs[3].value.trim(),
        section: inputs[4].value.trim(),
        year: inputs[5].value.trim()
      };
      
      try {
        const updatedPlayers = [...currentTeam.players];
        updatedPlayers[idx] = updatedPlayer;
        
        await updateTeam(currentTeam._id, { ...currentTeam, players: updatedPlayers });
        currentTeam.players[idx] = updatedPlayer;
        
        // Update display
        playerCard.querySelector('.player-name').textContent = updatedPlayer.name;
        playerForm.style.display = 'none';
        
        showToast('Player updated successfully!', 'success', 'Success');
      } catch (error) {
        console.error('Error updating player:', error);
        showToast('Failed to update player. Please try again.', 'error', 'Error');
      }
    });
    
    // Delete player
    if (deleteBtn) {
      deleteBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        if (!isAdmin) return;
        
        showConfirmModal(
          'Delete Player',
          `Are you sure you want to delete ${playerName}?`,
          async () => {
            try {
              const updatedPlayers = currentTeam.players.filter((_, i) => i !== idx);
              await updateTeam(currentTeam._id, { ...currentTeam, players: updatedPlayers });
              currentTeam.players = updatedPlayers;
              renderPlayers();
              updatePlayerCount();
              showToast('Player deleted successfully!', 'success', 'Success');
            } catch (error) {
              console.error('Error deleting player:', error);
              showToast('Failed to delete player. Please try again.', 'error', 'Error');
            }
          }
        );
      });
    }
    
    playersContainer.appendChild(playerCard);
  });
}

// ================= Player Management =================
addPlayerBtn.addEventListener('click', async () => {
  if (!isAdmin) return;
  if (!currentTeam) return;
  
  const playerCount = currentTeam.players ? currentTeam.players.length : 0;
  if (playerCount >= 10) {
    showToast('Maximum 10 players per team', 'warning', 'Limit Reached');
    return;
  }
  
  try {
    const newPlayer = {
      name: '',
      phone: '',
      roll: '',
      department: '',
      section: '',
      year: ''
    };
    
    const updatedPlayers = [...(currentTeam.players || []), newPlayer];
    await updateTeam(currentTeam._id, { ...currentTeam, players: updatedPlayers });
    currentTeam.players = updatedPlayers;
    
    renderPlayers();
    updatePlayerCount();
    showToast('Player added successfully!', 'success', 'Success');
  } catch (error) {
    console.error('Error adding player:', error);
    showToast('Failed to add player. Please try again.', 'error', 'Error');
  }
});

// ================= Delete Team =================
deleteTeamBtn.addEventListener('click', async () => {
  if (!isAdmin || !currentTeam) return;
  
  showConfirmModal(
    'Delete Team',
    `Are you sure you want to delete "${currentTeam.name}"? This action cannot be undone.`,
    async () => {
      try {
        await deleteTeam(currentTeam._id);
        currentTeam = null;
        popup.classList.remove('show');
      } catch (error) {
        console.error('Error deleting team:', error);
      }
    }
  );
});

// ================= Stats Update =================
function updateStats() {
  const totalTeams = teams.length;
  const totalPlayers = teams.reduce((sum, team) => sum + (team.players ? team.players.length : 0), 0);
  const avgPlayers = totalTeams > 0 ? (totalPlayers / totalTeams).toFixed(1) : 0;
  
  totalTeamsEl.textContent = totalTeams;
  totalPlayersEl.textContent = totalPlayers;
  avgPlayersEl.textContent = avgPlayers;
}

// ================= Event Listeners =================
// These will be registered in DOMContentLoaded

// ================= Search Functionality =================
// Moved to setupEventListeners function

// ================= Render Functions =================

// ================= Initialize App =================
document.addEventListener('DOMContentLoaded', () => {
  // Check for saved user
  const savedUser = localStorage.getItem('currentUser');
  if (savedUser) {
    currentUser = JSON.parse(savedUser);
    isAdmin = currentUser.isMentor || currentUser.role === 'admin';
    updateUI();
  }
  
  // Register event listeners
  setupEventListeners();
  
  fetchTeams();
  
  // Check if backend is available
  fetch(`${API_BASE_URL}/teams`)
    .then(() => {
      console.log('Backend connected successfully');
    })
    .catch(() => {
      showToast('Backend server not available. Please start the server.', 'error', 'Connection Error');
    });
});

function setupEventListeners() {
  // Login/Logout button
  loginLogoutBtn.addEventListener('click', () => {
    if (!isAdmin) {
      showModal('loginModal');
    } else {
      logout();
    }
  });

  // Login form
  document.getElementById('loginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;
    login(username, password);
  });

  // Signup form
  document.getElementById('signupForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('signupUsername').value;
    const password = document.getElementById('signupPassword').value;
    const confirmPassword = document.getElementById('signupConfirmPassword').value;
    const role = document.getElementById('signupRole').value;
    
    if (password !== confirmPassword) {
      showToast('Passwords do not match!', 'error', 'Signup Failed');
      return;
    }
    
    signup(username, password, role);
  });

  // Modal navigation
  document.getElementById('showSignupModal').addEventListener('click', () => {
    hideModal('loginModal');
    showModal('signupModal');
  });

  document.getElementById('showLoginModal').addEventListener('click', () => {
    hideModal('signupModal');
    showModal('loginModal');
  });

  // Team creation
  addTeamBtn.addEventListener('click', () => {
    if (!isAdmin) return;
    
    selectedLogo = null;
    document.getElementById('teamName').value = '';
    document.getElementById('teamModalTitle').textContent = 'Create New Team';
    document.getElementById('saveTeamBtn').textContent = 'Create Team';
    
    generateLogoGrid();
    showModal('teamModal');
  });

  // Team form submission
  document.getElementById('teamForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const teamName = document.getElementById('teamName').value.trim();
    if (!teamName) {
      showToast('Please enter a team name!', 'error', 'Validation Error');
      return;
    }
    
    if (!selectedLogo) {
      selectedLogo = getRandomLogo();
    }
    
    try {
      const teamData = {
        name: teamName,
        players: [],
        logo: selectedLogo
      };
      
      await createTeam(teamData);
      hideModal('teamModal');
    } catch (error) {
      console.error('Error creating team:', error);
    }
  });

  // Modal close buttons
  document.getElementById('closeLoginModal').addEventListener('click', () => hideModal('loginModal'));
  document.getElementById('closeSignupModal').addEventListener('click', () => hideModal('signupModal'));
  document.getElementById('closeTeamModal').addEventListener('click', () => hideModal('teamModal'));
  document.getElementById('closeConfirmModal').addEventListener('click', () => hideModal('confirmModal'));
  document.getElementById('closePopup').addEventListener('click', () => {
    hideModal('popup');
    currentTeam = null;
  });

  document.getElementById('cancelTeamModal').addEventListener('click', () => hideModal('teamModal'));

  // Close modals on backdrop click
  [loginModal, signupModal, teamModal, confirmModal, popup].forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        hideModal(modal.id);
        if (modal.id === 'popup') {
          currentTeam = null;
        }
      }
    });
  });

  // Close modals on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      hideAllModals();
    }
  });

  // Search functionality
  searchTeams.addEventListener('input', (e) => {
    const searchTerm = e.target.value.toLowerCase();
    filteredTeams = teams.filter(team => 
      team.name.toLowerCase().includes(searchTerm)
    );
    renderTeams();
  });
}