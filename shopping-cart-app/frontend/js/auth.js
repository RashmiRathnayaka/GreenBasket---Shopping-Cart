// ---------- Signup form ----------
const signupForm = document.getElementById("signupForm");
if (signupForm) {
  signupForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const alertBox = document.getElementById("alertBox");
    alertBox.innerHTML = "";

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    try {
      const data = await apiRequest("/auth/signup", {
        method: "POST",
        body: { name, email, password },
        auth: false,
      });
      saveSession(data.token, data.user);
      window.location.href = "index.html";
    } catch (err) {
      showAlert(alertBox, err.message);
    }
  });
}

// ---------- User login form ----------
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const alertBox = document.getElementById("alertBox");
    alertBox.innerHTML = "";

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    try {
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: { email, password },
        auth: false,
      });
      saveSession(data.token, data.user);
      window.location.href = "index.html";
    } catch (err) {
      showAlert(alertBox, err.message);
    }
  });
}

// ---------- Admin login form ----------
const adminLoginForm = document.getElementById("adminLoginForm");
if (adminLoginForm) {
  adminLoginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const alertBox = document.getElementById("alertBox");
    alertBox.innerHTML = "";

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    try {
      const data = await apiRequest("/auth/admin/login", {
        method: "POST",
        body: { email, password },
        auth: false,
      });
      saveSession(data.token, data.user);
      window.location.href = "admin.html";
    } catch (err) {
      showAlert(alertBox, err.message);
    }
  });
}

// ---------- Google login button ----------
const googleBtn = document.getElementById("googleLoginBtn");
if (googleBtn) {
  googleBtn.addEventListener("click", () => {
    window.location.href = `${API_BASE_URL}/auth/google`;
  });
}

// ---------- Show a banner if redirected back with an error ----------
(function checkUrlError() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("error") === "google_failed") {
    const alertBox = document.getElementById("alertBox");
    if (alertBox) showAlert(alertBox, "Google sign-in failed. Please try again.");
  }
})();
