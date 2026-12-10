import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const generateToken = (user) =>
  jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

export const register = async (req, res) => {
  try {
    const { name, email, password, role, department, bio } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    const normalizedRole = role === 'teacher' ? 'teacher' : 'student';
    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: normalizedRole,
      department: department || (normalizedRole === 'teacher' ? 'Faculty' : 'General Studies'),
      bio: bio || '',
    });

    const token = generateToken(user);
    return res.status(201).json({
      message: 'Account created successfully',
      token,
      user: user.toPublicJSON(),
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const firstMsg = Object.values(error.errors)[0]?.message || 'Validation failed';
      return res.status(400).json({ message: firstMsg });
    }
    return res.status(500).json({ message: 'Server error during registration' });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = generateToken(user);
    return res.json({
      message: 'Signed in successfully',
      token,
      user: user.toPublicJSON(),
    });
  } catch {
    return res.status(500).json({ message: 'Server error during login' });
  }
};

export const getMe = async (req, res) => {
  return res.json({ user: req.user.toPublicJSON() });
};

export const updateProfile = async (req, res) => {
  try {
    const { name, department, bio } = req.body;
    const updates = {};
    if (name !== undefined && name.trim()) updates.name = name.trim();
    if (department !== undefined) updates.department = department.trim();
    if (bio !== undefined) updates.bio = bio.trim();

    const updated = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    return res.json({
      message: 'Profile updated',
      user: updated.toPublicJSON(),
    });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Could not update profile' });
  }
};
