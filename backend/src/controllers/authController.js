const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");
const asyncHandler = require("../utils/asyncHandler");

// Generate JWT Token
const generateToken = (userId, email, role) => {
  return jwt.sign({ id: userId, email, role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "7d" });
};

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
const register = asyncHandler(async (req, res) => {
  const { name, email, password, confirmPassword } = req.body;

  // Validation
  if (!name || !email || !password || !confirmPassword) {
    return res.status(400).json({
      success: false,
      message: "Semua field wajib diisi.",
    });
  }

  if (password !== confirmPassword) {
    return res.status(400).json({
      success: false,
      message: "Password dan konfirmasi password tidak cocok.",
    });
  }

  if (password.length < 6) {
    return res.status(400).json({
      success: false,
      message: "Password minimal 6 karakter.",
    });
  }

  // Check if user already exists
  const existingUser = await pool.query("SELECT id FROM auth_users WHERE email = $1", [email.toLowerCase()]);

  if (existingUser.rows.length > 0) {
    return res.status(400).json({
      success: false,
      message: "Email sudah terdaftar.",
    });
  }

  // Hash password
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  // Create user in auth_users table
  const newUser = await pool.query("INSERT INTO auth_users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id, name, email, role, created_at", [name, email.toLowerCase(), hashedPassword, "user"]);

  // Also create user in users table (linking them correctly for data isolation)
  await pool.query("INSERT INTO users (name, email, created_by, auth_user_id) VALUES ($1, $2, $3, $4)", [name, email.toLowerCase(), newUser.rows[0].id, newUser.rows[0].id]);

  // Generate token
  const token = generateToken(newUser.rows[0].id, newUser.rows[0].email, newUser.rows[0].role);

  res.status(201).json({
    success: true,
    message: "Registrasi berhasil.",
    data: {
      user: {
        id: newUser.rows[0].id,
        name: newUser.rows[0].name,
        email: newUser.rows[0].email,
        role: newUser.rows[0].role,
      },
      token,
    },
  });
});

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Validation
  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Email dan password wajib diisi.",
    });
  }

  // Find user
  const result = await pool.query("SELECT id, name, email, password, role FROM auth_users WHERE email = $1", [email.toLowerCase()]);

  if (result.rows.length === 0) {
    return res.status(401).json({
      success: false,
      message: "Email atau password salah.",
    });
  }

  const user = result.rows[0];

  // Check password
  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    return res.status(401).json({
      success: false,
      message: "Email atau password salah.",
    });
  }

  // Generate token
  const token = generateToken(user.id, user.email, user.role);

  res.json({
    success: true,
    message: "Login berhasil.",
    data: {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token,
    },
  });
});

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
const logout = asyncHandler(async (req, res) => {
  // In a real app, you might want to blacklist the token or remove it from a token store
  res.json({
    success: true,
    message: "Logout berhasil.",
  });
});

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
const getCurrentUser = asyncHandler(async (req, res) => {
  const user = await pool.query("SELECT id, name, email, role, created_at FROM auth_users WHERE id = $1", [req.user.id]);

  if (user.rows.length === 0) {
    return res.status(404).json({
      success: false,
      message: "User tidak ditemukan.",
    });
  }

  res.json({
    success: true,
    data: user.rows[0],
  });
});

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = asyncHandler(async (req, res) => {
  const { name, email } = req.body;
  const userId = req.user.id;

  // Check if email already exists (if changing email)
  if (email && email !== req.user.email) {
    const existingEmail = await pool.query("SELECT id FROM auth_users WHERE email = $1 AND id != $2", [email.toLowerCase(), userId]);

    if (existingEmail.rows.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Email sudah digunakan oleh user lain.",
      });
    }
  }

  const updatedUser = await pool.query("UPDATE auth_users SET name = COALESCE($1, name), email = COALESCE($2, email) WHERE id = $3 RETURNING id, name, email, role, created_at", [name, email ? email.toLowerCase() : null, userId]);

  res.json({
    success: true,
    message: "Profil berhasil diperbarui.",
    data: updatedUser.rows[0],
  });
});

// @desc    Change password
// @route   PUT /api/auth/change-password
// @access  Private
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword, confirmPassword } = req.body;
  const userId = req.user.id;

  // Validation
  if (!currentPassword || !newPassword || !confirmPassword) {
    return res.status(400).json({
      success: false,
      message: "Semua field password wajib diisi.",
    });
  }

  if (newPassword !== confirmPassword) {
    return res.status(400).json({
      success: false,
      message: "Password baru dan konfirmasi password tidak cocok.",
    });
  }

  if (newPassword.length < 6) {
    return res.status(400).json({
      success: false,
      message: "Password baru minimal 6 karakter.",
    });
  }

  // Get current user
  const user = await pool.query("SELECT password FROM auth_users WHERE id = $1", [userId]);

  if (user.rows.length === 0) {
    return res.status(404).json({
      success: false,
      message: "User tidak ditemukan.",
    });
  }

  // Check current password
  const isPasswordValid = await bcrypt.compare(currentPassword, user.rows[0].password);

  if (!isPasswordValid) {
    return res.status(401).json({
      success: false,
      message: "Password saat ini salah.",
    });
  }

  // Hash new password
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(newPassword, salt);

  // Update password
  await pool.query("UPDATE auth_users SET password = $1 WHERE id = $2", [hashedPassword, userId]);

  res.json({
    success: true,
    message: "Password berhasil diubah.",
  });
});

module.exports = {
  register,
  login,
  logout,
  getCurrentUser,
  updateProfile,
  changePassword,
};
