// ================= Players Module =================
class PlayersManager {
  constructor() {
    this.teams = [];
    this.allPlayers = [];
    this.filteredPlayers = [];
    this.currentPlayer = null;
    this.currentView = 'table'; // 'table' or 'grid'
    this.filters = {
      team: '',
      year: '',
      department: ''
    };
    this.init();
  }

  async init() {
    // Load players for public viewing (no authentication required)
    await this.loadData();
    this.setupEventListeners();
    this.renderPlayers();
    this.updateStats();
    this.updateUIForAuthState();
  }

  async loadData() {
    try {
      Utils.showLoading();
      this.teams = await API.getTeams();
      this.extractPlayers();
      this.filteredPlayers = [...this.allPlayers];
    } catch (error) {
      Utils.handleError(error, 'loading players data');
    } finally {
      Utils.hideLoading();
    }
  }

  extractPlayers() {
    this.allPlayers = [];
    this.teams.forEach(team => {
      if (team.players && team.players.length > 0) {
        team.players.forEach(player => {
          this.allPlayers.push({
            ...player,
            teamId: team._id,
            teamName: team.name,
            teamLogo: team.logo
          });
        });
      }
    });
  }

  updateStats() {
    const stats = {
      totalPlayers: this.allPlayers.length,
      totalTeams: this.teams.filter(team => team.players && team.players.length > 0).length,
      avgYear: this.calculateAverageYear(),
      totalDepartments: this.getUniqueDepartments().length
    };

    Utils.setElementText('totalPlayersCount', stats.totalPlayers);
    Utils.setElementText('totalTeamsCount', stats.totalTeams);
    Utils.setElementText('avgYear', stats.avgYear);
    Utils.setElementText('totalDepartments', stats.totalDepartments);
  }

  calculateAverageYear() {
    const playersWithYear = this.allPlayers.filter(p => p.year && !isNaN(p.year));
    if (playersWithYear.length === 0) return '0';
    
    const sum = playersWithYear.reduce((acc, player) => acc + parseInt(player.year), 0);
    return (sum / playersWithYear.length).toFixed(1);
  }

  getUniqueDepartments() {
    const departments = this.allPlayers
      .map(p => p.department)
      .filter(dept => dept && dept.trim())
      .map(dept => dept.trim());
    
    return [...new Set(departments)];
  }

  renderPlayers() {
    this.updateFilters();
    
    if (this.currentView === 'table') {
      this.renderTableView();
    } else {
      this.renderGridView();
    }
  }

  renderTableView() {
    const tbody = document.getElementById('playersTableBody');
    if (!tbody) return;

    if (this.filteredPlayers.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="8" class="text-center" style="padding: 3rem; color: var(--text-muted);">
            <i class="fas fa-user-friends" style="font-size: 2rem; margin-bottom: 1rem; opacity: 0.5;"></i>
            <p>No players found</p>
            <p>Try adjusting your search or filter criteria</p>
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = this.filteredPlayers.map((player, index) => {
      const playerName = player.name && player.name.trim() ? player.name : `Player ${index + 1}`;
      const logo = player.teamLogo || Utils.getRandomLogo();
      
      return `
        <tr class="fade-in" style="animation-delay: ${index * 0.05}s">
          <td>
            <div class="flex items-center gap-3">
              <div class="player-avatar-small" style="background: linear-gradient(135deg, ${logo.color}, ${logo.color}80);">
                <i class="fas fa-user"></i>
              </div>
              <div>
                <div class="font-medium">${playerName}</div>
                <div class="text-sm text-muted">${player.roll || 'No roll number'}</div>
              </div>
            </div>
          </td>
          <td>
            <div class="flex items-center gap-2">
              <span style="color: ${logo.color};">${logo.emoji}</span>
              <span>${player.teamName}</span>
            </div>
          </td>
          <td>${player.year || 'Not specified'}</td>
          <td>${player.department || 'Not specified'}</td>
          <td>${player.section || 'Not specified'}</td>
          <td>${player.phone || 'Not provided'}</td>
          <td>${player.roll || 'Not provided'}</td>
          <td>
            <div class="flex gap-2">
              <button class="btn btn-outline btn-sm view-player-btn" data-player='${JSON.stringify(player)}'>
                <i class="fas fa-eye"></i>
              </button>
              ${Auth.canCreateTeams() ? `
                <button class="btn btn-outline btn-sm edit-player-btn" data-player='${JSON.stringify(player)}'>
                  <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-danger btn-sm delete-player-btn" data-player='${JSON.stringify(player)}'>
                  <i class="fas fa-trash"></i>
                </button>
              ` : ''}
            </div>
          </td>
        </tr>
      `;
    }).join('');

    this.attachPlayerActionListeners();
  }

  renderGridView() {
    const container = document.getElementById('playersGrid');
    if (!container) return;

    if (this.filteredPlayers.length === 0) {
      container.innerHTML = `
        <div class="text-center" style="grid-column: 1 / -1; padding: 3rem; color: var(--text-muted);">
          <i class="fas fa-user-friends" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.5;"></i>
          <p>No players found</p>
          <p>Try adjusting your search or filter criteria</p>
        </div>
      `;
      return;
    }

    container.innerHTML = this.filteredPlayers.map((player, index) => {
      const playerName = player.name && player.name.trim() ? player.name : `Player ${index + 1}`;
      const logo = player.teamLogo || Utils.getRandomLogo();
      
      return `
        <div class="player-card fade-in" style="animation-delay: ${index * 0.1}s">
          <div class="player-header">
            <div class="player-avatar" style="background: linear-gradient(135deg, ${logo.color}, ${logo.color}80);">
              <i class="fas fa-user"></i>
            </div>
            <div class="player-info">
              <h4>${playerName}</h4>
              <p>${player.roll || 'No roll number'}</p>
            </div>
            <div class="player-actions">
              <button class="btn btn-outline btn-sm view-player-btn" data-player='${JSON.stringify(player)}'>
                <i class="fas fa-eye"></i>
              </button>
              ${Auth.canCreateTeams() ? `
                <button class="btn btn-outline btn-sm edit-player-btn" data-player='${JSON.stringify(player)}'>
                  <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-danger btn-sm delete-player-btn" data-player='${JSON.stringify(player)}'>
                  <i class="fas fa-trash"></i>
                </button>
              ` : ''}
            </div>
          </div>
          <div class="player-details">
            <div class="detail-row">
              <span class="detail-label">Team:</span>
              <span class="detail-value">
                <span style="color: ${logo.color};">${logo.emoji}</span>
                ${player.teamName}
              </span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Year:</span>
              <span class="detail-value">${player.year || 'Not specified'}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Department:</span>
              <span class="detail-value">${player.department || 'Not specified'}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Section:</span>
              <span class="detail-value">${player.section || 'Not specified'}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Phone:</span>
              <span class="detail-value">${player.phone || 'Not provided'}</span>
            </div>
          </div>
        </div>
      `;
    }).join('');

    this.attachPlayerActionListeners();
  }

  attachPlayerActionListeners() {
    // View player buttons
    document.querySelectorAll('.view-player-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const player = JSON.parse(btn.dataset.player);
        this.showPlayerDetails(player);
      });
    });

    // Edit player buttons
    document.querySelectorAll('.edit-player-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const player = JSON.parse(btn.dataset.player);
        this.editPlayer(player);
      });
    });

    // Delete player buttons
    document.querySelectorAll('.delete-player-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const player = JSON.parse(btn.dataset.player);
        this.deletePlayer(player);
      });
    });
  }

  showPlayerDetails(player) {
    this.currentPlayer = player;
    this.populatePlayerModal();
    Utils.showModal('playerModal');
  }

  populatePlayerModal() {
    if (!this.currentPlayer) return;

    const playerName = this.currentPlayer.name && this.currentPlayer.name.trim() ? 
      this.currentPlayer.name : 'Unknown Player';
    
    Utils.setElementText('playerModalTitle', playerName);
    Utils.setElementText('playerName', playerName);
    Utils.setElementText('playerTeam', this.currentPlayer.teamName);
    Utils.setElementText('playerPhone', this.currentPlayer.phone || 'Not provided');
    Utils.setElementText('playerRoll', this.currentPlayer.roll || 'Not provided');
    Utils.setElementText('playerYear', this.currentPlayer.year || 'Not provided');
    Utils.setElementText('playerDepartment', this.currentPlayer.department || 'Not provided');
    Utils.setElementText('playerSection', this.currentPlayer.section || 'Not provided');

    // Show/hide action buttons based on permissions
    const editPlayerBtn = document.getElementById('editPlayerBtn');
    const removePlayerBtn = document.getElementById('removePlayerBtn');

    if (editPlayerBtn) editPlayerBtn.style.display = Auth.canCreateTeams() ? 'inline-flex' : 'none';
    if (removePlayerBtn) removePlayerBtn.style.display = Auth.canCreateTeams() ? 'inline-flex' : 'none';
  }

  editPlayer(player) {
    this.currentPlayer = player;
    this.populatePlayerEditForm();
    Utils.showModal('playerEditModal');
  }

  populatePlayerEditForm() {
    if (!this.currentPlayer) return;

    document.getElementById('editPlayerName').value = this.currentPlayer.name || '';
    document.getElementById('editPlayerPhone').value = this.currentPlayer.phone || '';
    document.getElementById('editPlayerRoll').value = this.currentPlayer.roll || '';
    document.getElementById('editPlayerYear').value = this.currentPlayer.year || '';
    document.getElementById('editPlayerDepartment').value = this.currentPlayer.department || '';
    document.getElementById('editPlayerSection').value = this.currentPlayer.section || '';
  }

  async savePlayerEdit() {
    if (!this.currentPlayer) return;

    const updatedPlayerData = {
      name: document.getElementById('editPlayerName').value.trim(),
      phone: document.getElementById('editPlayerPhone').value.trim(),
      roll: document.getElementById('editPlayerRoll').value.trim(),
      year: document.getElementById('editPlayerYear').value.trim(),
      department: document.getElementById('editPlayerDepartment').value.trim(),
      section: document.getElementById('editPlayerSection').value.trim()
    };

    if (!updatedPlayerData.name) {
      Utils.showToast('Please enter a player name!', 'error', 'Validation Error');
      return;
    }

    try {
      // Find the team and update the player
      const team = this.teams.find(t => t._id === this.currentPlayer.teamId);
      if (!team) {
        Utils.showToast('Team not found!', 'error', 'Error');
        return;
      }

      const playerIndex = team.players.findIndex(p => 
        p.name === this.currentPlayer.name && 
        p.roll === this.currentPlayer.roll
      );

      if (playerIndex === -1) {
        Utils.showToast('Player not found in team!', 'error', 'Error');
        return;
      }

      const updatedPlayers = [...team.players];
      updatedPlayers[playerIndex] = updatedPlayerData;

      await API.updateTeam(team._id, { ...team, players: updatedPlayers });
      
      // Update local data
      team.players = updatedPlayers;
      this.extractPlayers();
      this.filteredPlayers = [...this.allPlayers];
      this.renderPlayers();
      this.updateStats();

      Utils.hideModal('playerEditModal');
      Utils.showToast('Player updated successfully!', 'success', 'Success');
    } catch (error) {
      Utils.handleError(error, 'updating player');
    }
  }

  deletePlayer(player) {
    const playerName = player.name && player.name.trim() ? player.name : 'Unknown Player';

    Utils.showConfirmModal(
      'Delete Player',
      `Are you sure you want to delete ${playerName}? This will remove them from their team.`,
      async () => {
        try {
          // Find the team and remove the player
          const team = this.teams.find(t => t._id === player.teamId);
          if (!team) {
            Utils.showToast('Team not found!', 'error', 'Error');
            return;
          }

          const updatedPlayers = team.players.filter(p => 
            !(p.name === player.name && p.roll === player.roll)
          );

          await API.updateTeam(team._id, { ...team, players: updatedPlayers });
          
          // Update local data
          team.players = updatedPlayers;
          this.extractPlayers();
          this.filteredPlayers = [...this.allPlayers];
          this.renderPlayers();
          this.updateStats();

          Utils.showToast('Player deleted successfully!', 'success', 'Success');
        } catch (error) {
          Utils.handleError(error, 'deleting player');
        }
      }
    );
  }

  updateFilters() {
    // Update team filter options
    const teamFilter = document.getElementById('teamFilter');
    if (teamFilter) {
      const currentValue = teamFilter.value;
      teamFilter.innerHTML = '<option value="">All Teams</option>';
      
      const uniqueTeams = [...new Set(this.allPlayers.map(p => p.teamName))];
      uniqueTeams.forEach(teamName => {
        const option = document.createElement('option');
        option.value = teamName;
        option.textContent = teamName;
        teamFilter.appendChild(option);
      });
      
      teamFilter.value = currentValue;
    }

    // Update department filter options
    const departmentFilter = document.getElementById('departmentFilter');
    if (departmentFilter) {
      const currentValue = departmentFilter.value;
      departmentFilter.innerHTML = '<option value="">All Departments</option>';
      
      const uniqueDepartments = this.getUniqueDepartments();
      uniqueDepartments.forEach(dept => {
        const option = document.createElement('option');
        option.value = dept;
        option.textContent = dept;
        departmentFilter.appendChild(option);
      });
      
      departmentFilter.value = currentValue;
    }
  }

  applyFilters() {
    this.filteredPlayers = this.allPlayers.filter(player => {
      const matchesTeam = !this.filters.team || player.teamName === this.filters.team;
      const matchesYear = !this.filters.year || player.year === this.filters.year;
      const matchesDepartment = !this.filters.department || player.department === this.filters.department;
      
      return matchesTeam && matchesYear && matchesDepartment;
    });
    
    this.renderPlayers();
  }

  updateUIForAuthState() {
    // Update UI based on authentication state
    const adminLoginBtn = document.getElementById('adminLoginBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const importCsvBtn = document.getElementById('importCsvBtn');

    if (Auth.isAuthenticated() && Auth.canCreateTeams()) {
      // User is authenticated and can manage players
      if (adminLoginBtn) adminLoginBtn.classList.add('hidden');
      if (logoutBtn) logoutBtn.classList.remove('hidden');
      if (importCsvBtn) importCsvBtn.classList.remove('hidden');
    } else {
      // User is not authenticated or cannot manage players
      if (adminLoginBtn) adminLoginBtn.classList.remove('hidden');
      if (logoutBtn) logoutBtn.classList.add('hidden');
      if (importCsvBtn) importCsvBtn.classList.add('hidden');
    }
  }

  // ================= CSV Export/Import Methods =================
  
  exportPlayersToCSV() {
    try {
      if (this.allPlayers.length === 0) {
        Utils.showToast('No players data to export!', 'warning', 'Export Warning');
        return;
      }

      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
      const csv = this.convertPlayersToCSV(this.allPlayers);
      const filename = `players_export_${timestamp}.csv`;
      
      this.downloadCSV(csv, filename);
      Utils.showToast('Players data exported successfully!', 'success', 'Export Complete');
    } catch (error) {
      Utils.handleError(error, 'exporting players data');
    }
  }

  convertPlayersToCSV(players) {
    if (!players || players.length === 0) return '';

    // CSV header
    let csv = 'Player Name,Team Name,Year,Department,Section,Phone,Roll Number,Team ID\n';
    
    // CSV data rows
    players.forEach(player => {
      const name = (player.name || '').replace(/"/g, '""'); // Escape quotes
      const teamName = (player.teamName || '').replace(/"/g, '""');
      const year = player.year || '';
      const department = (player.department || '').replace(/"/g, '""');
      const section = (player.section || '').replace(/"/g, '""');
      const phone = player.phone || '';
      const roll = player.roll || '';
      const teamId = player.teamId || '';
      
      csv += `"${name}","${teamName}","${year}","${department}","${section}","${phone}","${roll}","${teamId}"\n`;
    });
    
    return csv;
  }

  downloadCSV(csv, filename) {
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }

  async importPlayersFromCSV(file) {
    try {
      Utils.showLoading();
      
      const text = await this.readFileAsText(file);
      const players = this.parseCSVToPlayers(text);
      
      if (players.length === 0) {
        Utils.showToast('No valid player data found in CSV file!', 'warning', 'Import Warning');
        return;
      }

      // Show confirmation modal with import preview
      this.showImportPreviewModal(players);
      
    } catch (error) {
      Utils.handleError(error, 'importing players data');
    } finally {
      Utils.hideLoading();
    }
  }

  readFileAsText(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = (e) => reject(e);
      reader.readAsText(file);
    });
  }

  parseCSVToPlayers(csvText) {
    const lines = csvText.split('\n').filter(line => line.trim());
    if (lines.length < 2) return []; // Need at least header + 1 data row

    const headers = lines[0].split(',').map(h => h.replace(/"/g, '').trim().toLowerCase());
    const players = [];

    for (let i = 1; i < lines.length; i++) {
      const values = this.parseCSVLine(lines[i]);
      if (values.length !== headers.length) continue;

      const player = {};
      headers.forEach((header, index) => {
        const value = values[index].replace(/"/g, '').trim();
        
        switch (header) {
          case 'player name':
            player.name = value;
            break;
          case 'team name':
            player.teamName = value;
            break;
          case 'year':
            player.year = value;
            break;
          case 'department':
            player.department = value;
            break;
          case 'section':
            player.section = value;
            break;
          case 'phone':
            player.phone = value;
            break;
          case 'roll number':
            player.roll = value;
            break;
          case 'team id':
            player.teamId = value;
            break;
        }
      });

      // Only add players with required fields
      if (player.name && player.teamName) {
        players.push(player);
      }
    }

    return players;
  }

  parseCSVLine(line) {
    const values = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        values.push(current);
        current = '';
      } else {
        current += char;
      }
    }
    
    values.push(current);
    return values;
  }

  showImportPreviewModal(players) {
    const modal = document.createElement('div');
    modal.className = 'modal show';
    modal.innerHTML = `
      <div class="modal-content" style="max-width: 800px;">
        <div class="modal-header">
          <div class="modal-title">
            <i class="fas fa-file-import"></i>
            <span>Import Players Preview</span>
          </div>
          <button class="close-btn" id="closeImportPreviewModal">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="import-summary">
            <p><strong>Found ${players.length} players to import:</strong></p>
            <div class="import-preview">
              <table class="data-table" style="max-height: 300px; overflow-y: auto;">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Team</th>
                    <th>Year</th>
                    <th>Department</th>
                    <th>Roll</th>
                  </tr>
                </thead>
                <tbody>
                  ${players.slice(0, 10).map(player => `
                    <tr>
                      <td>${player.name || 'N/A'}</td>
                      <td>${player.teamName || 'N/A'}</td>
                      <td>${player.year || 'N/A'}</td>
                      <td>${player.department || 'N/A'}</td>
                      <td>${player.roll || 'N/A'}</td>
                    </tr>
                  `).join('')}
                  ${players.length > 10 ? `<tr><td colspan="5" class="text-center">... and ${players.length - 10} more players</td></tr>` : ''}
                </tbody>
              </table>
            </div>
          </div>
          <div class="import-warning">
            <i class="fas fa-exclamation-triangle"></i>
            <p><strong>Warning:</strong> This will add new players to existing teams. Make sure the team names match exactly.</p>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-outline" id="cancelImport">Cancel</button>
          <button class="btn btn-primary" id="confirmImport">Import ${players.length} Players</button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);
    document.body.style.overflow = 'hidden';

    // Setup event listeners
    const closeBtn = modal.querySelector('#closeImportPreviewModal');
    const cancelBtn = modal.querySelector('#cancelImport');
    const confirmBtn = modal.querySelector('#confirmImport');

    const closeModal = () => {
      modal.remove();
      document.body.style.overflow = '';
    };

    closeBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);
    
    confirmBtn.addEventListener('click', async () => {
      closeModal();
      await this.processPlayerImport(players);
    });

    // Close on backdrop click
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        closeModal();
      }
    });
  }

  async processPlayerImport(players) {
    try {
      Utils.showLoading();
      
      let successCount = 0;
      let errorCount = 0;
      const errors = [];

      for (const player of players) {
        try {
          // Find the team by name
          const team = this.teams.find(t => t.name === player.teamName);
          if (!team) {
            errors.push(`Team "${player.teamName}" not found for player "${player.name}"`);
            errorCount++;
            continue;
          }

          // Check if player already exists (by name and roll)
          const existingPlayer = team.players.find(p => 
            p.name === player.name && p.roll === player.roll
          );

          if (existingPlayer) {
            errors.push(`Player "${player.name}" with roll "${player.roll}" already exists in team "${team.name}"`);
            errorCount++;
            continue;
          }

          // Add player to team
          const newPlayer = {
            name: player.name,
            year: player.year || '',
            department: player.department || '',
            section: player.section || '',
            phone: player.phone || '',
            roll: player.roll || ''
          };

          const updatedPlayers = [...team.players, newPlayer];
          await API.updateTeam(team._id, { ...team, players: updatedPlayers });
          
          // Update local data
          team.players = updatedPlayers;
          successCount++;

        } catch (error) {
          errors.push(`Error importing player "${player.name}": ${error.message}`);
          errorCount++;
        }
      }

      // Refresh data and UI
      this.extractPlayers();
      this.filteredPlayers = [...this.allPlayers];
      this.renderPlayers();
      this.updateStats();

      // Show results
      if (successCount > 0) {
        Utils.showToast(`Successfully imported ${successCount} players!`, 'success', 'Import Complete');
      }
      
      if (errorCount > 0) {
        console.warn('Import errors:', errors);
        Utils.showToast(`${errorCount} players could not be imported. Check console for details.`, 'warning', 'Import Issues');
      }

    } catch (error) {
      Utils.handleError(error, 'processing player import');
    } finally {
      Utils.hideLoading();
    }
  }

  setupEventListeners() {
    // Search functionality
    const searchInput = document.getElementById('searchPlayers');
    if (searchInput) {
      searchInput.addEventListener('input', Utils.debounce((e) => {
        const searchTerm = e.target.value.toLowerCase();
        this.filteredPlayers = Utils.searchItems(this.allPlayers, searchTerm, [
          'name', 'roll', 'department', 'section', 'teamName'
        ]);
        this.renderPlayers();
      }, 300));
    }

    // CSV Export functionality
    const exportCsvBtn = document.getElementById('exportCsvBtn');
    if (exportCsvBtn) {
      exportCsvBtn.addEventListener('click', () => {
        this.exportPlayersToCSV();
      });
    }

    // CSV Import functionality
    const importCsvBtn = document.getElementById('importCsvBtn');
    const csvFileInput = document.getElementById('csvFileInput');
    
    if (importCsvBtn) {
      importCsvBtn.addEventListener('click', () => {
        csvFileInput.click();
      });
    }

    if (csvFileInput) {
      csvFileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
          this.importPlayersFromCSV(file);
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
        this.renderPlayers(); // Re-render to update player cards
      });
    }

    // Filter functionality
    const filters = ['teamFilter', 'yearFilter', 'departmentFilter'];
    filters.forEach(filterId => {
      const filter = document.getElementById(filterId);
      if (filter) {
        filter.addEventListener('change', (e) => {
          const filterType = filterId.replace('Filter', '');
          this.filters[filterType] = e.target.value;
          this.applyFilters();
        });
      }
    });

    // View toggle
    const tableViewBtn = document.getElementById('tableViewBtn');
    const gridViewBtn = document.getElementById('gridViewBtn');
    
    if (tableViewBtn) {
      tableViewBtn.addEventListener('click', () => {
        this.currentView = 'table';
        this.renderPlayers();
        this.updateViewToggleButtons();
      });
    }

    if (gridViewBtn) {
      gridViewBtn.addEventListener('click', () => {
        this.currentView = 'grid';
        this.renderPlayers();
        this.updateViewToggleButtons();
      });
    }

    // Player edit form
    const playerEditForm = document.getElementById('playerEditForm');
    if (playerEditForm) {
      playerEditForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        await this.savePlayerEdit();
      });
    }

    // Modal close buttons
    this.setupModalCloseButtons();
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
            <p>Admin access is required for player management and tournament administration.</p>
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

  updateViewToggleButtons() {
    const tableViewBtn = document.getElementById('tableViewBtn');
    const gridViewBtn = document.getElementById('gridViewBtn');
    const playersTable = document.getElementById('playersTable');
    const playersGrid = document.getElementById('playersGrid');

    if (this.currentView === 'table') {
      if (tableViewBtn) tableViewBtn.classList.add('active');
      if (gridViewBtn) gridViewBtn.classList.remove('active');
      if (playersTable) playersTable.style.display = 'table';
      if (playersGrid) playersGrid.style.display = 'none';
    } else {
      if (tableViewBtn) tableViewBtn.classList.remove('active');
      if (gridViewBtn) gridViewBtn.classList.add('active');
      if (playersTable) playersTable.style.display = 'none';
      if (playersGrid) playersGrid.style.display = 'grid';
    }
  }

  setupModalCloseButtons() {
    const closeButtons = [
      { id: 'closePlayerModal', action: () => Utils.hideModal('playerModal') },
      { id: 'closePlayerEditModal', action: () => Utils.hideModal('playerEditModal') },
      { id: 'closeConfirmModal', action: () => Utils.hideModal('confirmModal') },
      { id: 'cancelPlayerEdit', action: () => Utils.hideModal('playerEditModal') },
      { id: 'cancelConfirm', action: () => Utils.hideModal('confirmModal') }
    ];

    closeButtons.forEach(({ id, action }) => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.addEventListener('click', action);
      }
    });
  }
}

// Initialize Players Manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  // Only initialize if we're on the players page
  if (document.getElementById('playersPage')) {
    window.playersManager = new PlayersManager();
  }
});
