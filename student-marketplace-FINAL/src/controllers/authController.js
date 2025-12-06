/**
 * File: authController.js
 * Description: Controller handling user authentication, registration, and verification
 * Author: Darrel Okoukoni, Divine Nworisa, Vyas Harsh
 * Date: October 2025
 */

const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { AppDataSource } = require("../config/database");

/**
 * Register a new user account
 */
const register = async (req, res) => {
  try {
    const userRepository = AppDataSource.getRepository("User");
    
    const { email, password, fullName, phoneNumber, campusLocation } = req.body;

    if (!email || !password || !fullName) {
      return res.status(400).json({
        success: false,
        error: "Email, password, and full name are required",
      });
    }

    if (!email.endsWith("@saskpolytech.ca")) {
      return res.status(400).json({
        success: false,
        error: "Email must be a @saskpolytech.ca address",
      });
    }

    const existingUser = await userRepository.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: "Email already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const studentIDUrl = req.file ? req.file.path : null;

    const user = userRepository.create({
      email,
      password: hashedPassword,
      fullName,
      phoneNumber,
      campusLocation,
      studentIDUrl,
    });

    await userRepository.save(user);

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      user: {
        userID: user.userID,
        email: user.email,
        fullName: user.fullName,
      },
    });
  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({ success: false, error: "Registration failed. Please try again later." });
  }
};

/**
 * Login user
 */
const login = async (req, res) => {
  try {
    const userRepository = AppDataSource.getRepository("User");
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: "Email and password are required",
      });
    }

    const user = await userRepository.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({
        success: false,
        error: "Invalid email or password",
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        error: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      { userId: user.userID, email: user.email },
      process.env.JWT_SECRET || "supersecretkey123",
      { expiresIn: "7d" }
    );

    res.status(200).json({
      success: true,
      token,
      user: {
        userID: user.userID,
        email: user.email,
        fullName: user.fullName,
        isVerified: user.isVerified,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ success: false, error: "Login failed. Please check your connection and try again." });
  }
};

/**
 * Get current user profile
 */
const getProfile = async (req, res) => {
  try {
    const userRepository = AppDataSource.getRepository("User");
    const userId = req.user?.userId;

    const user = await userRepository.findOne({ where: { userID: userId } });
    if (!user) {
      return res.status(404).json({ success: false, error: "User not found" });
    }

    res.status(200).json({
      success: true,
      user: {
        userID: user.userID,
        email: user.email,
        fullName: user.fullName,
        phoneNumber: user.phoneNumber,
        campusLocation: user.campusLocation,
        isVerified: user.isVerified,
        joinDate: user.joinDate,
      },
    });
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({ success: false, error: "Failed to retrieve user profile information." });
  }
};

/**
 * Upload student ID for verification
 */
const verifyStudent = async (req, res) => {
  try {
    const userRepository = AppDataSource.getRepository("User");
    const userId = req.user?.userId;
    const { studentIDUrl } = req.body;

    if (!studentIDUrl) {
      return res.status(400).json({
        success: false,
        error: "Student ID image URL is required",
      });
    }

    const user = await userRepository.findOne({ where: { userID: userId } });
    if (!user) {
      return res.status(404).json({ success: false, error: "User not found" });
    }

    user.studentIDUrl = studentIDUrl;
    user.isVerified = true;
    user.verifiedAt = new Date();

    await userRepository.save(user);

    res.status(200).json({
      success: true,
      message: "Student ID uploaded and verified successfully",
      user: {
        userID: user.userID,
        email: user.email,
        fullName: user.fullName,
        isVerified: user.isVerified,
        verifiedAt: user.verifiedAt,
      },
    });
  } catch (error) {
    console.error("Verify student error:", error);
    res.status(500).json({ success: false, error: "Failed to process student ID verification." });
  }
};

/**
 * Get user's verification status
 */
const getVerificationStatus = async (req, res) => {
  try {
    const userRepository = AppDataSource.getRepository("User");
    const userId = req.user?.userId;

    const user = await userRepository.findOne({ where: { userID: userId } });
    if (!user) {
      return res.status(404).json({ success: false, error: "User not found" });
    }

    res.status(200).json({
      success: true,
      verification: {
        isVerified: user.isVerified,
        studentIDUrl: user.studentIDUrl,
        verifiedAt: user.verifiedAt,
      },
    });
  } catch (error) {
    console.error("Get verification status error:", error);
    res.status(500).json({ success: false, error: "Unable to retrieve verification status." });
  }
};

/**
 * Update user profile
 */
const updateProfile = async (req, res) => {
  try {
    const userRepository = AppDataSource.getRepository("User");
    const userId = req.user?.userId;

    const { fullName, phone } = req.body;

    const user = await userRepository.findOne({ where: { userID: userId } });
    if (!user) {
      return res.status(404).json({ success: false, error: "User not found" });
    }

    if (fullName) user.fullName = fullName;
    if (phone !== undefined) user.phoneNumber = phone;

    await userRepository.save(user);

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: {
        userID: user.userID,
        email: user.email,
        fullName: user.fullName,
        phone: user.phoneNumber,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({ success: false, error: "Failed to update profile details." });
  }
};

/**
 * Change user password
 */
const changePassword = async (req, res) => {
  try {
    const userRepository = AppDataSource.getRepository("User");
    const userId = req.user?.userId;

    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        error: "Current password and new password are required"
      });
    }

    const user = await userRepository.findOne({ where: { userID: userId } });
    if (!user) {
      return res.status(404).json({ success: false, error: "User not found" });
    }

    const isPasswordValid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        error: "Current password is incorrect"
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.passwordHash = hashedPassword;

    await userRepository.save(user);

    res.status(200).json({
      success: true,
      message: "Password updated successfully"
    });
  } catch (error) {
    console.error("Change password error:", error);
    res.status(500).json({ success: false, error: "Failed to update password. Please try again." });
  }
};

/**
 * Delete user account
 */
const deleteAccount = async (req, res) => {
  try {
    const userRepository = AppDataSource.getRepository("User");
    const listingRepository = AppDataSource.getRepository("Listing");
    const messageRepository = AppDataSource.getRepository("Message");
    const userId = req.user?.userId;

    const user = await userRepository.findOne({ where: { userID: userId } });
    if (!user) {
      return res.status(404).json({ success: false, error: "User not found" });
    }

    await listingRepository.delete({ sellerID: userId });
    await messageRepository.delete({ senderID: userId });
    await messageRepository.delete({ receiverID: userId });
    await userRepository.remove(user);

    res.status(200).json({
      success: true,
      message: "Account deleted successfully"
    });
  } catch (error) {
    console.error("Delete account error:", error);
    res.status(500).json({ success: false, error: "Failed to delete account. Please contact support." });
  }
};

module.exports = { register, login, getProfile, updateProfile, changePassword, deleteAccount, verifyStudent, getVerificationStatus };