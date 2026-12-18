import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { signToken } from '../utils/jwt.js';

const SALT_ROUNDS = 12;


const DUMMY_HASH = bcrypt.hashSync('not-a-real-password-1', SALT_ROUNDS);


export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  const existing = await User.findOne({ email });
  if (existing) throw new ApiError(409, 'Email is already registered');

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await User.create({ name, email, passwordHash, role });

  res.status(201).json({
    success: true,
    message: 'Account created',
    data: { user, token: signToken(user) },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password, role } = req.body;

  const user = await User.findOne({ email }).select('+passwordHash');

  const isMatch = await bcrypt.compare(password, user ? user.passwordHash : DUMMY_HASH);
  if (!user || !isMatch) {

    throw new ApiError(401, 'Invalid email or password');
  }

  if (role && role !== user.role) {
    throw new ApiError(403, `This account is not registered as a ${role}`);
  }

  res.json({
    success: true,
    message: 'Logged in',
    data: { user, token: signToken(user) },
  });
});


export const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { user: req.user } });
});

// PUT /api/auth/profile (protected): change the display name
export const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { name: req.body.name },
    { new: true, runValidators: true }
  );

  res.json({ success: true, message: 'Profile updated', data: { user } });
});

// PUT /api/auth/password (protected): change the password
// A wrong current password is a 400, not a 401: the client logs the user out on any 401.
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+passwordHash');

  if (!(await bcrypt.compare(currentPassword, user.passwordHash))) {
    throw new ApiError(400, 'Current password is incorrect', [
      { field: 'currentPassword', message: 'Current password is incorrect' },
    ]);
  }
  if (await bcrypt.compare(newPassword, user.passwordHash)) {
    throw new ApiError(400, 'New password must be different from the current one', [
      { field: 'newPassword', message: 'New password must be different from the current one' },
    ]);
  }

  user.passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
  await user.save();

  res.json({ success: true, message: 'Password updated' });
});
