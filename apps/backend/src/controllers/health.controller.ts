import { Request, Response } from 'express';
import prisma from '../config/prisma';

export const getHealth = async (req: Request, res: Response) => {
  try {
    // Test DB connectivity
    await prisma.$queryRaw`SELECT 1`;

    return res.json({
      success: true,
      message: "Backend is healthy",
      server: "running",
      database: "connected",
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    console.error("Health Check Failed:", error);
    return res.status(500).json({
      success: false,
      message: "Backend health check failed",
      server: "running",
      database: "disconnected",
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
};
