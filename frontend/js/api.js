// ================= API Module =================
class APIManager {
  constructor() {
    this.baseUrl = 'http://localhost:5000';
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    };

    // Add auth token if available
    if (Auth.isAuthenticated()) {
      config.headers.Authorization = `Bearer ${Auth.token}`;
    }

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `HTTP ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error(`API Error (${endpoint}):`, error);
      throw error;
    }
  }

  // ================= Teams API =================
  async getTeams() {
    return await this.request('/teams');
  }

  async getTeam(id) {
    return await this.request(`/teams/${id}`);
  }

  async createTeam(teamData) {
    return await this.request('/teams', {
      method: 'POST',
      body: JSON.stringify(teamData)
    });
  }

  async updateTeam(id, teamData) {
    return await this.request(`/teams/${id}`, {
      method: 'PUT',
      body: JSON.stringify(teamData)
    });
  }

  async deleteTeam(id) {
    return await this.request(`/teams/${id}`, {
      method: 'DELETE'
    });
  }

  // ================= Users API =================
  async getUsers() {
    return await this.request('/admin/users');
  }

  async updateUserRole(id, role) {
    return await this.request(`/admin/users/${id}/role`, {
      method: 'PUT',
      body: JSON.stringify({ role })
    });
  }

  // ================= Google Sheets API =================
  async getGoogleSheetsAuthUrl() {
    return await this.request('/admin/google-sheets/auth-url');
  }

  async handleGoogleSheetsCallback(code) {
    return await this.request('/admin/google-sheets/callback', {
      method: 'POST',
      body: JSON.stringify({ code })
    });
  }

  // ================= Health Check =================
  async getHealthStatus() {
    return await this.request('/health');
  }
}

// Initialize API Manager
const API = new APIManager();
