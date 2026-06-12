// Authentication functionality
class AuthManager {
  constructor() {
    this.token = localStorage.getItem("authToken");
    this.user = null;
    this.init();
  }

  init() {
    this.checkAuthStatus();
    this.setupEventListeners();
    this.updateUI();
  }

  setupEventListeners() {
    // Login form
    const loginForm = document.getElementById("loginFormElement");
    if (loginForm) {
      loginForm.addEventListener("submit", (e) => this.handleLogin(e));
    }

    // Register form
    const registerForm = document.getElementById("registerFormElement");
    if (registerForm) {
      registerForm.addEventListener("submit", (e) => this.handleRegister(e));
    }

    // Tab switching
    const authTabs = document.querySelectorAll(".auth-tab");
    authTabs.forEach((tab) => {
      tab.addEventListener("click", () => this.switchTab(tab.dataset.tab));
    });

    // Auth link switching
    const authLinks = document.querySelectorAll("[data-switch]");
    authLinks.forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        this.switchTab(link.dataset.switch);
      });
    });

    // Logout functionality
    const logoutBtn = document.getElementById("logoutBtn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => this.logout());
    }
  }

  async handleLogin(e) {
    e.preventDefault();

    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        this.setToken(data.token);
        this.user = data.user;
        this.showMessage("Login successful!", "success");
        setTimeout(() => {
          window.location.href = "/";
        }, 1000);
      } else {
        this.showMessage(data.message || "Login failed", "error");
      }
    } catch (error) {
      console.error("Login error:", error);
      this.showMessage("Network error. Please try again.", "error");
    }
  }

  async handleRegister(e) {
    e.preventDefault();

    const username = document.getElementById("registerUsername").value;
    const email = document.getElementById("registerEmail").value;
    const password = document.getElementById("registerPassword").value;
    const department = document.getElementById("registerDepartment").value;

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, email, password, department }),
      });

      const data = await response.json();

      if (response.ok) {
        this.setToken(data.token);
        this.user = data.user;
        this.showMessage("Registration successful!", "success");
        setTimeout(() => {
          window.location.href = "/";
        }, 1000);
      } else {
        this.showMessage(data.message || "Registration failed", "error");
      }
    } catch (error) {
      console.error("Registration error:", error);
      this.showMessage("Network error. Please try again.", "error");
    }
  }

  switchTab(tabName) {
    // Update tab buttons
    document.querySelectorAll(".auth-tab").forEach((tab) => {
      tab.classList.remove("active");
    });
    document.querySelector(`[data-tab="${tabName}"]`).classList.add("active");

    // Update form visibility
    document.querySelectorAll(".auth-form").forEach((form) => {
      form.classList.remove("active");
    });
    document.getElementById(`${tabName}Form`).classList.add("active");
  }

  setToken(token) {
    this.token = token;
    localStorage.setItem("authToken", token);
  }

  logout() {
    this.token = null;
    this.user = null;
    localStorage.removeItem("authToken");
    this.updateUI();
    this.showMessage("Logged out successfully", "success");
  }

  async checkAuthStatus() {
    if (!this.token) return;

    try {
      const response = await fetch("/api/auth/profile", {
        headers: {
          Authorization: `Bearer ${this.token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        this.user = data.user;
      } else {
        this.logout();
      }
    } catch (error) {
      console.error("Auth check error:", error);
      this.logout();
    }
  }

  updateUI() {
    const navLinks = document.getElementById("navLinks");
    if (!navLinks) return;

    // Remove existing auth-related nav items
    const existingAuthItems = navLinks.querySelectorAll(".auth-nav");
    existingAuthItems.forEach((item) => item.remove());

    if (this.user) {
      // User is logged in
      const logoutLi = document.createElement("li");
      logoutLi.className = "auth-nav";
      logoutLi.innerHTML = `
        <span class="user-info">Welcome, ${this.user.username}</span>
        <button id="logoutBtn" class="btn btn-small">Logout</button>
      `;
      navLinks.appendChild(logoutLi);

      // Re-setup logout event listener
      const logoutBtn = document.getElementById("logoutBtn");
      if (logoutBtn) {
        logoutBtn.addEventListener("click", () => this.logout());
      }
    } else {
      // User is not logged in
      const loginLi = document.createElement("li");
      loginLi.className = "auth-nav";
      loginLi.innerHTML = `<a href="/login.html">Login</a>`;
      navLinks.appendChild(loginLi);
    }
  }

  showMessage(message, type = "info") {
    // Remove existing messages
    const existingMessages = document.querySelectorAll(".auth-message");
    existingMessages.forEach((msg) => msg.remove());

    const messageDiv = document.createElement("div");
    messageDiv.className = `auth-message ${type}`;
    messageDiv.textContent = message;

    const authContainer = document.querySelector(".auth-container");
    if (authContainer) {
      authContainer.insertBefore(messageDiv, authContainer.firstChild);
    }

    // Auto-remove after 5 seconds
    setTimeout(() => {
      if (messageDiv.parentNode) {
        messageDiv.remove();
      }
    }, 5000);
  }

  getToken() {
    return this.token;
  }

  getUser() {
    return this.user;
  }

  isAdmin() {
    return this.user && this.user.role === "admin";
  }
}

// Initialize auth manager when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  window.authManager = new AuthManager();
});