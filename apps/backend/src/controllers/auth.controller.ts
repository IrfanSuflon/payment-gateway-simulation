import { Request, Response } from 'express';
import authService from '../services/auth.service';

export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: "Name, email, and password are required" });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
    }

    const user = await authService.register(req.body);

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      user
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error.message === 'Email already registered' ? error.message : "Registration failed"
    });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required" });
    }

    const result = await authService.login(req.body);

    return res.json({
      success: true,
      message: "Login successful",
      ...result
    });
  } catch (error: any) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password"
    });
  }
};

export const getMe = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: "Not authenticated" });
    }

    const user = await authService.getUserById(req.user.id);

    return res.json({
      success: true,
      user
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch user profile" });
  }
};
