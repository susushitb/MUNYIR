import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from '@/lib/db';

const JWT_SECRET = process.env.JWT_SECRET || 'munyir-secret-key';

export interface AuthUser {
  DID: number;
  DNev: string;
  Email: string;
  Munkakor: string;
  Admin: boolean;
  FelhasznaloNev: string;
}

export interface LoginCredentials {
  felhasznaloNev: string;
  jelszo: string;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function generateToken(user: AuthUser): string {
  return jwt.sign(
    {
      DID: user.DID,
      FelhasznaloNev: user.FelhasznaloNev,
      Admin: user.Admin,
      Munkakor: user.Munkakor
    },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
}

export function verifyToken(token: string): any {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
}

export async function authenticateUser(credentials: LoginCredentials): Promise<AuthUser | null> {
  const user = await db.dolgozok.findUnique({
    where: {
      FelhasznaloNev: credentials.felhasznaloNev
    }
  });

  if (!user) {
    return null;
  }

  const isValidPassword = await verifyPassword(credentials.jelszo, user.JelszoHash);
  if (!isValidPassword) {
    return null;
  }

  return {
    DID: user.DID,
    DNev: user.DNev,
    Email: user.Email,
    Munkakor: user.Munkakor,
    Admin: user.Admin,
    FelhasznaloNev: user.FelhasznaloNev
  };
}

export function getUserRole(user: AuthUser): 'user' | 'manager' | 'admin' {
  if (user.Admin) return 'admin';
  if (user.Munkakor.toLowerCase().includes('manager') || user.Munkakor.toLowerCase().includes('vezető')) {
    return 'manager';
  }
  return 'user';
}