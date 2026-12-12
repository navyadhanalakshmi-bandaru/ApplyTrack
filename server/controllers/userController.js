const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { userResponse } = require('./authController');

// GET /api/users/profile
const getProfile = asyncHandler(async (req, res) => {
  res.json({ success: true, user: userResponse(req.user) });
});

// PUT /api/users/profile  (name, email, optional new password with currentPassword)
const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  const { name, email, password, currentPassword } = req.body;

  if (email && email !== user.email && (await User.findOne({ email }))) {
    throw new ApiError(409, 'Email is already registered');
  }
  if (password) {
    if (!currentPassword || !(await user.comparePassword(currentPassword))) {
      throw new ApiError(400, 'Current password is incorrect');
    }
    user.password = password; // re-hashed by the pre-save hook
  }
  if (name) user.name = name;
  if (email) user.email = email;
  await user.save();
  res.json({ success: true, user: userResponse(user) });
});

module.exports = { getProfile, updateProfile };
