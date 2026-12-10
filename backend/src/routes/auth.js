import { Router } from "express";
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
const router = Router();
import logger from "../config/logger.js";

router.post("/signup", async (req, res) => {
  try {
    logger.info("BODY:", req.body);
    if (!req.body) {
      return res.status(400).json({ message: "Request body is missing"});
    }
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: "name, email, password are required"
      });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters"});
    }
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already exists"});
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, passwordHash });
    res.status(201).json({ message: "Account created successfully",
      user: { id: user._id, name: user.name, email: user.email}
    });
  } catch (error) {
    logger.info("SIGNUP ERROR:", error);
    res.status(500).json({ message: "Signup failed", error: error.message });
  }
});
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({message: "Email and password are required"});
    }
    const user = await User.findOne({ email: email.toLowerCase().trim()
    });
    logger.info("USER:", user);
   logger.info("PASSWORD HASH:", user?.passwordHash);
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    if (!user.passwordHash) {
      return res.status(500).json({ message: "Password hash not found for this user" });
    }
    const isMatch = await bcrypt.compare(
      password,
      user.passwordHash
    );
    if (!isMatch) {
      return res.status(401).json({  message: "Invalid email or password"});
    }
    const token = jwt.sign(
      { userId: user._id, role: user.role},
      process.env.JWT_SECRET || "change-this-secret-before-deployment",
      { expiresIn: "1d" } );
    res.status(200).json({ message: "Login successful",token, user: {id: user._id, _id: user._id, name: user.name, email: user.email, role: user.role}
    });
  } catch (error) {
   logger.info("LOGIN ERROR:", error);
    res.status(500).json({message: "Login failed", error: error.message
    });
  }
});
export default router;
