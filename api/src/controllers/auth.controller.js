
import bcrypt from "bcryptjs";
import { User } from "../models/User.js";
import { signToken } from "../utils/jwt.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new ApiError(409, "An account with this email already exists");
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await User.create({
    name,
    email,
    passwordHash,
    role,
  });

  res.status(201).json({
    token: signToken(user),
    user,
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password, role } = req.body;

  const user = await User.findOne({ email }).select("+passwordHash");

  if (!user) {
    throw new ApiError(401, "Invalid email or password");
  }

  const passwordMatches = await bcrypt.compare(
    password,
    user.passwordHash
  );

  if (!passwordMatches || (role && role !== user.role)) {
    throw new ApiError(401, "Invalid email or password");
  }

  res.json({
    token: signToken(user),
    user,
  });
});

export const getMe = asyncHandler(async (req, res) => {
  res.json({
    user: req.user,
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name } = req.body;

  if (
    typeof name !== "string" ||
    name.trim().length < 2 ||
    name.trim().length > 60
  ) {
    throw new ApiError(
      400,
      "Name must be between 2 and 60 characters"
    );
  }

  req.user.name = name.trim();

  await req.user.save();

  res.json({
    user: req.user,
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (
    typeof currentPassword !== "string" ||
    typeof newPassword !== "string"
  ) {
    throw new ApiError(
      400,
      "Current and new password are required"
    );
  }

  if (
    newPassword.length < 8 ||
    newPassword.length > 72 ||
    !/[A-Za-z]/.test(newPassword) ||
    !/[0-9]/.test(newPassword)
  ) {
    throw new ApiError(
      400,
      "Password must be 8 to 72 characters with a letter and a number"
    );
  }

  const user = await User.findById(req.user._id).select("+passwordHash");

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  const passwordMatches = await bcrypt.compare(
    currentPassword,
    user.passwordHash
  );

  if (!passwordMatches) {
    throw new ApiError(400, "Current password is incorrect");
  }

  if (currentPassword === newPassword) {
    throw new ApiError(
      400,
      "New password must be different from the current one"
    );
  }

  user.passwordHash = await bcrypt.hash(newPassword, 10);

  await user.save();

  res.json({
    message: "Password updated",
  });
});
