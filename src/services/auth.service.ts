import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import prisma from '../config/database.js';
import { config } from '../config/index.js';
import { UnauthorizedError } from '../utils/errors.js';
import { LoginInput, AuthResponse, AdminPayload } from '../types/index.js';

export class AuthService {
  /**
   * Authenticate admin with email and password
   */
  async login(input: LoginInput): Promise<AuthResponse> {
    const { email, password } = input;

    // Find admin by email
    const admin = await prisma.admin.findUnique({
      where: { email },
    });

    if (!admin) {
      throw new UnauthorizedError('Invalid credentials');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, admin.password);

    if (!isPasswordValid) {
      throw new UnauthorizedError('Invalid credentials');
    }

    // Generate JWT token
    const payload: AdminPayload = {
      id: admin.id,
      email: admin.email,
    };

    const token = jwt.sign(payload, config.jwt.secret, {
      expiresIn: config.jwt.expiresIn,
    } as jwt.SignOptions);

    // Return admin without password
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: _pwd, ...adminWithoutPassword } = admin;

    return {
      admin: adminWithoutPassword,
      token,
    };
  }

  /**
   * Get admin profile by ID
   */
  async getProfile(adminId: string): Promise<Omit<AdminPayload, 'password'> | null> {
    const admin = await prisma.admin.findUnique({
      where: { id: adminId },
      select: {
        id: true,
        email: true,
        name: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return admin;
  }

  /**
   * Refresh JWT token
   */
  async refreshToken(adminId: string): Promise<string> {
    const admin = await prisma.admin.findUnique({
      where: { id: adminId },
    });

    if (!admin) {
      throw new UnauthorizedError('Admin not found');
    }

    const payload: AdminPayload = {
      id: admin.id,
      email: admin.email,
    };

    return jwt.sign(payload, config.jwt.secret, {
      expiresIn: config.jwt.expiresIn,
    } as jwt.SignOptions);
  }
}

export const authService = new AuthService();
