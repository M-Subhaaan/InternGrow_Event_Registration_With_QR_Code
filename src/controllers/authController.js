const bcrypt = require("bcrypt");
const crypto = require("crypto");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/appError");
const User = require("../models/userModel");
const generateToken = require("../utils/generateToken");
const emailService = require("../services/emailService");

// Register
exports.register = catchAsync(async (req, res, next) => {
  const { name, email, password } = req.body;

  const existingUser = await User.findOne({
    where: { email },
  });

  if (existingUser) {
    return next(AppError("Email already exists", 400));
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    role: "user",
  });

  const token = generateToken(user, res);

  res.status(201).json({
    status: "success",
    token,
    data: {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    },
  });
});

// Login
exports.login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;

  const user = await User.findOne({
    where: { email },
  });

  if (!user) {
    return next(AppError("Invalid email or password", 401));
  }

  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    return next(AppError("Invalid email or password", 401));
  }

  const token = generateToken(user, res);

  res.status(200).json({
    status: "success",
    token,
    data: {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    },
  });
});

// Create Admin
exports.createAdmin = catchAsync(async (req, res, next) => {
  const { name, email, password } = req.body;

  const existingUser = await User.findOne({
    where: { email },
  });

  if (existingUser) {
    return next(AppError("User Already Exists with this Email", 400));
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const admin = await User.create({
    name,
    email,
    password: hashedPassword,
    role: "admin",
  });

  res.status(201).json({
    status: "Success",
    data: {
      id: admin.id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
    },
  });
});

//Promote User
exports.promoteUser = catchAsync(async (req, res, next) => {
  const id = req.params.userId;

  const user = await User.findByPk(id);

  if (!user) {
    return next(AppError("User Not Found with That ID", 400));
  }

  if (user.role === "admin") {
    return next(AppError("This User is Already an Admin", 400));
  }

  user.role = "admin";

  await user.save();

  res.status(200).json({
    status: "Success",
    message: "User Promoted to Admin Successfuly",
  });
});

//Demote Admin
exports.demoteAdmin = catchAsync(async (req, res, next) => {
  const id = req.params.userId;

  const admin = await User.findByPk(id);

  if (!admin) {
    return next(AppError("No User Found with that ID", 400));
  }

  if (admin.role === "user") {
    return next(AppError("This is Already a User", 400));
  }

  if (admin.id === id && admin.role === "admin") {
    return next(AppError(" You cannot demote yourself", 400));
  }

  admin.role = "user";
  await admin.save();

  res.status(200).json({
    status: "Success",
    message: "Admin demoted to user successfully",
  });
});

//Forgot Password
exports.forgotPassword = catchAsync(async (req, res, next) => {
  const email = req.body.email;

  if (!email) {
    return next(AppError("Please Provide You Email Address", 400));
  }

  const user = await User.findOne({ where: { email } });

  if (!user) {
    return next(AppError("No User Found with That Email Address", 400));
  }

  const resetToken = crypto.randomBytes(32).toString("hex");

  const hashedToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  user.resetPasswordToken = hashedToken;

  user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);

  await user.save();

  const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

  await emailService.sendPasswordResetEmail(user.email, resetUrl);

  res.status(200).json({
    status: "Success",
    message: "A Reset Link Has Been Sent to Your Email Address",
  });
});

//Reset Password
exports.resetPassword = catchAsync(async (req, res, next) => {
  const token = req.params.token;
  const password = req.body.newPassword;

  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

  const user = await User.findOne({
    where: {
      resetPasswordToken: hashedToken,
    },
  });

  if (!user) {
    return next(AppError("Invalid Reset Token", 400));
  }

  if (user.resetPasswordExpires < new Date()) {
    return next(AppError("Reset token has been expired", 400));
  }

  const newPassword = await bcrypt.hash(password, 10);

  user.password = newPassword;

  user.resetPasswordToken = null;

  user.resetPasswordExpires = null;

  await user.save();

  res.status(200).json({
    status: "Success",
    message: "Password reset successfully",
  });
});
