import { NextRequest, NextResponse } from 'next/server';
import { authenticateUser, generateToken } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const { felhasznaloNev, jelszo } = await request.json();

    if (!felhasznaloNev || !jelszo) {
      return NextResponse.json(
        { error: 'Felhasználónév és jelszó megadása kötelező' },
        { status: 400 }
      );
    }

    const user = await authenticateUser({ felhasznaloNev, jelszo });

    if (!user) {
      return NextResponse.json(
        { error: 'Érvénytelen felhasználónév vagy jelszó' },
        { status: 401 }
      );
    }

    // Block employee access - only admins and managers can login
    const isAdmin = user.Admin;
    const isManager = isAdmin || user.Munkakor.toLowerCase().includes('manager') || user.Munkakor.toLowerCase().includes('vezető');
    
    if (!isManager) {
      return NextResponse.json(
        { error: 'Ez a rendszer kizárólag vezetők és adminisztrátorok számára elérhető' },
        { status: 403 }
      );
    }

    const token = generateToken(user);

    const response = NextResponse.json({
      message: 'Sikeres bejelentkezés',
      user: {
        DID: user.DID,
        DNev: user.DNev,
        Email: user.Email,
        Munkakor: user.Munkakor,
        Admin: user.Admin,
        FelhasznaloNev: user.FelhasznaloNev
      },
      token
    });

    response.cookies.set('auth-token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 86400 // 24 hours
    });

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Szerver hiba történt' },
      { status: 500 }
    );
  }
}