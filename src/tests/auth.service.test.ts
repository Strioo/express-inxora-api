import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

// Mock Prisma
const mockPrisma = {
  admin: {
    findUnique: jest.fn(),
  },
};

jest.mock('../config/database', () => ({
  default: mockPrisma,
  prisma: mockPrisma,
}));

// Import after mocking
import { AuthService } from '../services/auth.service.js';
import { UnauthorizedError } from '../utils/errors.js';

describe('AuthService', () => {
  let authService: AuthService;

  beforeEach(() => {
    authService = new AuthService();
    jest.clearAllMocks();
  });

  describe('login', () => {
    const mockAdmin = {
      id: 'admin-uuid-123',
      email: 'admin@studio.com',
      password: '', // Will be set in tests
      name: 'Test Admin',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    it('should successfully login with valid credentials', async () => {
      const password = 'validPassword123';
      const hashedPassword = await bcrypt.hash(password, 10);
      mockAdmin.password = hashedPassword;

      mockPrisma.admin.findUnique.mockResolvedValue(mockAdmin);

      const result = await authService.login({
        email: mockAdmin.email,
        password,
      });

      expect(result).toHaveProperty('admin');
      expect(result).toHaveProperty('token');
      expect(result.admin.email).toBe(mockAdmin.email);
      expect(result.admin).not.toHaveProperty('password');
      expect(typeof result.token).toBe('string');

      // Verify token is valid
      const decoded = jwt.verify(result.token, process.env.JWT_SECRET || 'test-jwt-secret') as {
        id: string;
        email: string;
      };
      expect(decoded.id).toBe(mockAdmin.id);
      expect(decoded.email).toBe(mockAdmin.email);
    });

    it('should throw UnauthorizedError for non-existent email', async () => {
      mockPrisma.admin.findUnique.mockResolvedValue(null);

      await expect(
        authService.login({
          email: 'nonexistent@studio.com',
          password: 'anypassword',
        })
      ).rejects.toThrow(UnauthorizedError);
    });

    it('should throw UnauthorizedError for invalid password', async () => {
      const hashedPassword = await bcrypt.hash('correctPassword', 10);
      mockAdmin.password = hashedPassword;

      mockPrisma.admin.findUnique.mockResolvedValue(mockAdmin);

      await expect(
        authService.login({
          email: mockAdmin.email,
          password: 'wrongPassword',
        })
      ).rejects.toThrow(UnauthorizedError);
    });
  });

  describe('getProfile', () => {
    it('should return admin profile without password', async () => {
      const mockAdminProfile = {
        id: 'admin-uuid-123',
        email: 'admin@studio.com',
        name: 'Test Admin',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrisma.admin.findUnique.mockResolvedValue(mockAdminProfile);

      const result = await authService.getProfile('admin-uuid-123');

      expect(result).toEqual(mockAdminProfile);
      expect(result).not.toHaveProperty('password');
    });

    it('should return null for non-existent admin', async () => {
      mockPrisma.admin.findUnique.mockResolvedValue(null);

      const result = await authService.getProfile('non-existent-id');

      expect(result).toBeNull();
    });
  });

  describe('refreshToken', () => {
    it('should generate a new token for valid admin', async () => {
      const mockAdmin = {
        id: 'admin-uuid-123',
        email: 'admin@studio.com',
        password: 'hashedPassword',
        name: 'Test Admin',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrisma.admin.findUnique.mockResolvedValue(mockAdmin);

      const token = await authService.refreshToken('admin-uuid-123');

      expect(typeof token).toBe('string');

      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'test-jwt-secret') as {
        id: string;
        email: string;
      };
      expect(decoded.id).toBe(mockAdmin.id);
      expect(decoded.email).toBe(mockAdmin.email);
    });

    it('should throw UnauthorizedError for non-existent admin', async () => {
      mockPrisma.admin.findUnique.mockResolvedValue(null);

      await expect(authService.refreshToken('non-existent-id')).rejects.toThrow(UnauthorizedError);
    });
  });
});
