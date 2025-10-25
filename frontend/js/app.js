// ================= Main App Module =================
class App {
  constructor() {
    this.currentPage = this.getCurrentPage();
    this.init();
  }

  init() {
    this.setupNavigation();
    this.setupMobileMenu();
    this.setupGlobalEventListeners();
    this.initializePage();
  }

  getCurrentPage() {
    const path = window.location.pathname;
    const filename = path.split('/').pop();
    
    switch (filename) {
      case 'index.html':
      case '':
        return 'dashboard';
      case 'teams.html':
        return 'teams';
      case 'players.html':
        return 'players';
      case 'profile.html':
        return 'profile';
      default:
        return 'dashboard';
    }
  }

  setupNavigation() {
    // Update active navigation link
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
      const page = link.dataset.page;
      if (page === this.currentPage) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });

    // Add click handlers for navigation
    navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        const page = link.dataset.page;
        if (page && page !== this.currentPage) {
          this.navigateToPage(page);
        }
      });
    });
  }

  navigateToPage(page) {
    const pageMap = {
      'dashboard': 'index.html',
      'teams': 'teams.html',
      'players': 'players.html',
      'profile': 'profile.html'
    };

    const filename = pageMap[page];
    if (filename) {
      window.location.href = filename;
    }
  }

  setupMobileMenu() {
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');

    if (navToggle && navMenu) {
      navToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        navToggle.classList.toggle('active');
      });

      // Close mobile menu when clicking on a link
      navMenu.addEventListener('click', (e) => {
        if (e.target.classList.contains('nav-link')) {
          navMenu.classList.remove('active');
          navToggle.classList.remove('active');
        }
      });

      // Close mobile menu when clicking outside
      document.addEventListener('click', (e) => {
        if (!navToggle.contains(e.target) && !navMenu.contains(e.target)) {
          navMenu.classList.remove('active');
          navToggle.classList.remove('active');
        }
      });
    }
  }

  setupGlobalEventListeners() {
    // Handle authentication state changes
    document.addEventListener('authStateChanged', () => {
      this.handleAuthStateChange();
    });

    // Handle window resize
    window.addEventListener('resize', Utils.debounce(() => {
      this.handleResize();
    }, 250));

    // Handle page visibility change
    document.addEventListener('visibilitychange', () => {
      this.handleVisibilityChange();
    });

    // Handle keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      this.handleKeyboardShortcuts(e);
    });

    // Handle online/offline status
    window.addEventListener('online', () => {
      Utils.showToast('Connection restored', 'success', 'Online');
    });

    window.addEventListener('offline', () => {
      Utils.showToast('Connection lost', 'warning', 'Offline');
    });
  }

  handleAuthStateChange() {
    // Update UI based on authentication state
    if (Auth.isAuthenticated()) {
      this.showAuthenticatedUI();
    } else {
      this.showUnauthenticatedUI();
    }
  }

  showAuthenticatedUI() {
    // Show navigation
    const navbar = document.getElementById('navbar');
    if (navbar) {
      navbar.style.display = 'block';
    }

    // Hide login modal if open
    Utils.hideModal('loginModal');
    Utils.hideModal('signupModal');
  }

  showUnauthenticatedUI() {
    // Show login modal
    Auth.showLoginModal();
  }

  handleResize() {
    // Close mobile menu on resize
    const navMenu = document.getElementById('navMenu');
    const navToggle = document.getElementById('navToggle');
    
    if (navMenu && navToggle) {
      navMenu.classList.remove('active');
      navToggle.classList.remove('active');
    }

    // Adjust layout for mobile
    if (window.innerWidth <= 768) {
      this.enableMobileLayout();
    } else {
      this.disableMobileLayout();
    }
  }

  enableMobileLayout() {
    // Add mobile-specific classes or behaviors
    document.body.classList.add('mobile-layout');
  }

  disableMobileLayout() {
    // Remove mobile-specific classes or behaviors
    document.body.classList.remove('mobile-layout');
  }

  handleVisibilityChange() {
    if (document.hidden) {
      // Page is hidden
      this.pauseUpdates();
    } else {
      // Page is visible
      this.resumeUpdates();
    }
  }

  pauseUpdates() {
    // Pause any ongoing updates or animations
    console.log('Page hidden - pausing updates');
  }

  resumeUpdates() {
    // Resume updates when page becomes visible
    console.log('Page visible - resuming updates');
    
    // Refresh data if needed
    this.refreshCurrentPageData();
  }

  handleKeyboardShortcuts(e) {
    // Only handle shortcuts when not in input fields
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
      return;
    }

    // Ctrl/Cmd + K for search
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      this.focusSearch();
    }

    // Escape to close modals
    if (e.key === 'Escape') {
      Utils.hideAllModals();
    }

    // Ctrl/Cmd + N for new team (if on teams page)
    if ((e.ctrlKey || e.metaKey) && e.key === 'n' && this.currentPage === 'teams') {
      e.preventDefault();
      const createTeamBtn = document.getElementById('createTeamBtn');
      if (createTeamBtn) {
        createTeamBtn.click();
      }
    }
  }

  focusSearch() {
    const searchInputs = [
      document.getElementById('searchTeams'),
      document.getElementById('searchPlayers'),
      document.getElementById('searchUsers')
    ];

    const activeSearchInput = searchInputs.find(input => input && input.offsetParent !== null);
    if (activeSearchInput) {
      activeSearchInput.focus();
    }
  }

  refreshCurrentPageData() {
    // Refresh data for the current page
    switch (this.currentPage) {
      case 'dashboard':
        if (window.dashboardManager) {
          window.dashboardManager.refresh();
        }
        break;
      case 'teams':
        if (window.teamsManager) {
          window.teamsManager.loadTeams();
        }
        break;
      case 'players':
        if (window.playersManager) {
          window.playersManager.loadData();
        }
        break;
      case 'profile':
        if (window.profileManager) {
          window.profileManager.loadUserData();
        }
        break;
    }
  }

  initializePage() {
    // Initialize page-specific functionality
    switch (this.currentPage) {
      case 'dashboard':
        this.initializeDashboard();
        break;
      case 'teams':
        this.initializeTeams();
        break;
      case 'players':
        this.initializePlayers();
        break;
      case 'profile':
        this.initializeProfile();
        break;
    }
  }

  initializeDashboard() {
    // Dashboard-specific initialization
    console.log('Initializing dashboard page');
  }

  initializeTeams() {
    // Teams-specific initialization
    console.log('Initializing teams page');
  }

  initializePlayers() {
    // Players-specific initialization
    console.log('Initializing players page');
  }

  initializeProfile() {
    // Profile-specific initialization
    console.log('Initializing profile page');
  }

  // Public methods for external use
  showLoading() {
    Utils.showLoading();
  }

  hideLoading() {
    Utils.hideLoading();
  }

  showToast(message, type = 'info', title = '') {
    Utils.showToast(message, type, title);
  }

  navigateTo(page) {
    this.navigateToPage(page);
  }

  refreshData() {
    this.refreshCurrentPageData();
  }
}

// ================= Global Error Handling =================
window.addEventListener('error', (event) => {
  console.error('Global error:', event.error);
  Utils.showToast('An unexpected error occurred', 'error', 'Error');
});

window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled promise rejection:', event.reason);
  Utils.showToast('An unexpected error occurred', 'error', 'Error');
});

// ================= Service Worker Registration =================
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then(registration => {
        console.log('SW registered: ', registration);
      })
      .catch(registrationError => {
        console.log('SW registration failed: ', registrationError);
      });
  });
}

// ================= Initialize App =================
document.addEventListener('DOMContentLoaded', () => {
  // Initialize the main app
  window.app = new App();
  
  // Check authentication status
  Auth.checkAuthStatus().then(isAuthenticated => {
    if (!isAuthenticated) {
      // Show login modal if not authenticated
      Auth.showLoginModal();
    }
  });
});

// ================= Export for global access =================
window.App = App;
