import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value;

    if (!token) {
      return NextResponse.json(
        { error: 'Nincs érvényes token' },
        { status: 401 }
      );
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json(
        { error: 'Érvénytelen token' },
        { status: 401 }
      );
    }

    // Check if user has proper permissions (not just a regular employee)
    const isAdmin = decoded.Admin;
    const isManager = isAdmin || decoded.Munkakor.toLowerCase().includes('manager') || decoded.Munkakor.toLowerCase().includes('vezető');
    
    if (!isManager) {
      return NextResponse.json(
        { error: 'Hozzáférés megtagadva - ez a rendszer kizárólag vezetők és adminisztrátorok számára elérhető' },
        { status: 403 }
      );
    }

    const user = await db.dolgozok.findUnique({
      where: {
        DID: decoded.DID
      },
      select: {
        DID: true,
        DNev: true,
        Email: true,
        Telefonszam: true,
        Nem: true,
        Munkakor: true,
        Admin: true,
        FelhasznaloNev: true
      }
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Felhasználó nem található' },
        { status: 404 }
      );
    }

    return NextResponse.json({ user });
  } catch (error) {
    console.error('Auth me error:', error);
    return NextResponse.json(
      { error: 'Szerver hiba történt' },
      { status: 500 }
    );
  }
}