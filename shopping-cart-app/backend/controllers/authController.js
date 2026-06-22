const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Helper to create a signed JWT for a given user id
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
};

// Shapes the user object returned to the client (never send password hash)
const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  authProvider: user.authProvider,
});

// @route POST /api/auth/signup
// @desc  Register a new end-user using email & password
const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email and password are all required" });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ message: "An account with this email already exists" });
    }

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      authProvider: "local",
      role: "user",
    });

    const token = generateToken(user._id);
    res.status(201).json({ token, user: formatUser(user) });
  } catch (err) {
    res.status(500).json({ message: "Signup failed", error: err.message });
  }
};

// @route POST /api/auth/login
// @desc  Login for end-users (email & password, local accounts only)
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    if (user.role === "admin") {
      return res.status(403).json({ message: "Admins must use the admin login endpoint" });
    }

    if (user.authProvider === "google" && !user.password) {
      return res.status(400).json({ message: "This account uses Google Sign-In. Please log in with Google." });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = generateToken(user._id);
    res.json({ token, user: formatUser(user) });
  } catch (err) {
    res.status(500).json({ message: "Login failed", error: err.message });
  }
};

// @route POST /api/auth/admin/login
// @desc  Separate login endpoint for admin users only
const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const admin = await User.findOne({ email: email.toLowerCase(), role: "admin" });

    if (!admin) {
      return res.status(401).json({ message: "Invalid admin credentials" });
    }

    const isMatch = await admin.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid admin credentials" });
    }

    const token = generateToken(admin._id);
    res.json({ token, user: formatUser(admin) });
  } catch (err) {
    res.status(500).json({ message: "Admin login failed", error: err.message });
  }
};

// @route GET /api/auth/google/callback (handled via passport, this runs after success)
// @desc  Issues a JWT and redirects back to frontend with the token in the URL
const googleCallback = (req, res) => {
  const token = generateToken(req.user._id);
  const clientUrl = process.env.CLIENT_URL || "http://localhost:5501";
  // Redirect to a frontend page that reads the token from the query string and stores it
  res.redirect(`${clientUrl}/oauth-success.html?token=${token}`);
};

// @route GET /api/auth/me
// @desc  Returns the currently logged in user's profile (requires JWT)
const getMe = async (req, res) => {
  res.json({ user: formatUser(req.user) });
};

module.exports = { signup, login, adminLogin, googleCallback, getMe };
