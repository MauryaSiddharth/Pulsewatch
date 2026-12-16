import User from "../models/user.model.js";
import generateToken from "../utils/generateToken.js";
import { getEmailConfigStatus, sendTestEmail } from "../services/email.service.js";

// POST /api/auth/register
export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "User already exists",
      });
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
    });

    const token = generateToken(user._id);

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Registration failed",
    });
  }
};

// POST /api/auth/login
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = generateToken(user._id);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Login failed",
    });
  }
};

// GET /api/auth/me
export const getCurrentUser = async (req, res) => {
  return res.status(200).json({
    success: true,
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
    },
  });
};

// GET /api/auth/email-status
export const getEmailStatus = async (req, res) => {
  const status = getEmailConfigStatus();
  return res.status(200).json({
    success: true,
    emailStatus: {
      ...status,
      recipient: req.user.email,
    },
  });
};

// POST /api/auth/test-email
export const testEmailNotification = async (req, res) => {
  const status = getEmailConfigStatus();
  if (!status.configured) {
    return res.status(400).json({
      success: false,
      message:
        "SMTP is not configured on the backend. Set SMTP_USER and SMTP_PASS in backend/.env.",
    });
  }

  const result = await sendTestEmail({
    to: req.user.email,
    name: req.user.name,
  });

  if (!result.sent) {
    return res.status(502).json({
      success: false,
      message: `Failed to send test email: ${result.error}`,
    });
  }

  return res.status(200).json({
    success: true,
    message: `Test email sent to ${req.user.email}`,
  });
};