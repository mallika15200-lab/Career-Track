
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

function tokenFor(user) {
  return jwt.sign(
    { sub: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
}

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    avatar: user.avatar,
  };
}

function respond(res, user, status = 200) {
  return res.status(status).json({
    success: true,
    token: tokenFor(user),
    user: publicUser(user),
  });
}

// Student Registration
exports.register = async (req, res) => {
  const { name, email, password } = req.body;

  if (!name?.trim() || !email?.trim() || !password) {
    return res.status(400).json({
      success: false,
      message: "Name, email and password are required.",
    });
  }

  if (password.length < 8) {
    return res.status(400).json({
      success: false,
      message: "Password must be at least 8 characters.",
    });
  }

  const normalizedEmail = email.trim().toLowerCase();

  if (await User.exists({ email: normalizedEmail })) {
    return res.status(409).json({
      success: false,
      message: "An account with this email already exists.",
    });
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    role: "student",
  });

  return respond(res, user, 201);
};

// Student and Admin Login
exports.login = async (req, res) => {
  const { email, password, role = "student" } = req.body;

  if (!email || !password || !["student", "admin"].includes(role)) {
    return res.status(400).json({
      success: false,
      message: "Valid email, password and role are required.",
    });
  }

  const user = await User.findOne({
    email: email.trim().toLowerCase(),
    role,
  }).select("+passwordHash");

  if (
    !user ||
    !user.passwordHash ||
    !(await bcrypt.compare(password, user.passwordHash))
  ) {
    return res.status(401).json({
      success: false,
      message: "Invalid credentials.",
    });
  }

  return respond(res, user);
};

// Get Logged-in User
exports.me = async (req, res) => {
  return res.json({
    success: true,
    user: publicUser(req.user),
  });
};
