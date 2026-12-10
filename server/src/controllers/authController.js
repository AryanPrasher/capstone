import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { isDatabaseConnected } from '../config/database.js';

const JWT_SECRET = process.env.JWT_SECRET || 'capstone-super-secret-key-2026';

function generateToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

function sanitizeUser(userDoc) {
  const userObj = userDoc.toObject ? userDoc.toObject() : { ...userDoc };
  delete userObj.password;
  return userObj;
}

export async function register(req, res) {
  try {
    const {
      name,
      email,
      username,
      password,
      role = 'student',
      institutionName = '',
      organizationName = '',
      department = ''
    } = req.body;

    if (!name || !email || !username || !password) {
      return res.status(400).json({ success: false, message: 'All required fields must be filled.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }

    if (!isDatabaseConnected()) {
      return res.status(503).json({
        success: false,
        message: 'Database connection unavailable. Please ensure MongoDB is running and connected.'
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanUsername = username.trim().toLowerCase();

    // Check if user already exists in MongoDB
    const existingUser = await User.findOne({
      $or: [{ email: cleanEmail }, { username: cleanUsername }]
    });

    if (existingUser) {
      const field = existingUser.email === cleanEmail ? 'Email' : 'Username';
      return res.status(409).json({ success: false, message: `${field} is already registered.` });
    }

    const newUser = new User({
      name: name.trim(),
      email: cleanEmail,
      username: cleanUsername,
      password,
      role,
      institutionName: institutionName.trim(),
      organizationName: organizationName.trim(),
      department: department.trim(),
      avatarSeed: cleanUsername
    });

    await newUser.save();

    const token = generateToken({
      id: newUser._id,
      name: newUser.name,
      email: newUser.email,
      username: newUser.username,
      role: newUser.role
    });

    return res.status(201).json({
      success: true,
      message: 'Account created successfully!',
      token,
      user: sanitizeUser(newUser)
    });
  } catch (err) {
    console.error('Registration error:', err);
    if (err.name === 'ValidationError') {
      const firstMsg = Object.values(err.errors).map((e) => e.message)[0] || err.message;
      return res.status(400).json({ success: false, message: firstMsg });
    }
    if (err.code === 11000) {
      const field = Object.keys(err.keyPattern || {})[0] || 'Account';
      return res.status(409).json({ success: false, message: `${field} is already registered.` });
    }
    return res.status(500).json({ success: false, message: 'Server error during registration: ' + err.message });
  }
}

export async function login(req, res) {
  try {
    const { identifier, password } = req.body;

    if (!identifier || !password) {
      return res.status(400).json({ success: false, message: 'Please provide both username/email and password.' });
    }

    if (!isDatabaseConnected()) {
      return res.status(503).json({
        success: false,
        message: 'Database connection unavailable. Please ensure MongoDB is running and connected.'
      });
    }

    const cleanIdentifier = identifier.trim().toLowerCase();
    const user = await User.findOne({
      $or: [{ email: cleanIdentifier }, { username: cleanIdentifier }]
    });

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials. User not found.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials. Incorrect password.' });
    }

    const token = generateToken({
      id: user._id,
      name: user.name,
      email: user.email,
      username: user.username,
      role: user.role
    });

    return res.status(200).json({
      success: true,
      message: 'Logged in successfully!',
      token,
      user: sanitizeUser(user)
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ success: false, message: 'Server error during login: ' + err.message });
  }
}

export async function getMe(req, res) {
  try {
    return res.status(200).json({
      success: true,
      user: req.user
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch user session: ' + err.message });
  }
}
