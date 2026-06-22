const express = require("express");
const passport = require("passport");
const router = express.Router();
const { signup, login, adminLogin, googleCallback, getMe } = require("../controllers/authController");
const { protect } = require("../middleware/auth");

// End-user email/password registration & login
router.post("/signup", signup);
router.post("/login", login);

// Separate admin login
router.post("/admin/login", adminLogin);

// Google OAuth — only wired up if credentials exist in .env, otherwise
// these routes return a clear error instead of crashing the server.
const googleConfigured = !!(
  process.env.GOOGLE_CLIENT_ID &&
  process.env.GOOGLE_CLIENT_SECRET &&
  process.env.GOOGLE_CALLBACK_URL
);

if (googleConfigured) {
  router.get("/google", passport.authenticate("google", { scope: ["profile", "email"], session: false }));
  router.get(
    "/google/callback",
    passport.authenticate("google", { session: false, failureRedirect: "/login.html?error=google_failed" }),
    googleCallback
  );
} else {
  router.get("/google", (req, res) => {
    res.status(503).json({ message: "Google login is not configured on this server yet." });
  });
  router.get("/google/callback", (req, res) => {
    res.status(503).json({ message: "Google login is not configured on this server yet." });
  });
}

// Current logged-in user profile
router.get("/me", protect, getMe);

module.exports = router;
