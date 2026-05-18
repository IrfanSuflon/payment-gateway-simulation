import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../config/prisma';
import { generateUniqueSisId } from '../utils/generateSisId';

class AuthService {
  async register(userData: any) {
    const { name, email, password } = userData;

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      throw new Error('Email already registered');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const sisid = await generateUniqueSisId('user');

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        sisid,
      },
      select: {
        id: true,
        sisid: true,
        name: true,
        email: true,
        role: true,
        createdAt: true
      }
    });

    return user;
  }

  async login(credentials: any) {
    const { email, password } = credentials;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new Error('Invalid email or password');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new Error('Invalid email or password');
    }

    const secret = process.env.JWT_SECRET || 'change_this_secret';
    const token = jwt.sign(
      { id: user.id, sisid: user.sisid, email: user.email, role: user.role },
      secret,
      { expiresIn: (process.env.JWT_EXPIRES_IN || '1d') as any }
    );

    return {
      token,
      user: {
        id: user.id,
        sisid: user.sisid,
        name: user.name,
        email: user.email,
        role: user.role
      }
    };
  }

  async getUserById(id: number) {
    return await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        sisid: true,
        name: true,
        email: true,
        role: true
      }
    });
  }
}

export default new AuthService();
