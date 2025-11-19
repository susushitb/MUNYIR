import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyToken, hashPassword } from '@/lib/auth';

// GET - List all workers
export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value;
    const decoded = verifyToken(token);

    if (!decoded) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const nev = searchParams.get('nev');
    const munkakor = searchParams.get('munkakor');

    const where: any = {};
    if (nev) where.DNev = { contains: nev };
    if (munkakor) where.Munkakor = { contains: munkakor };

    const dolgozok = await db.dolgozok.findMany({
      where,
      select: {
        DID: true,
        DNev: true,
        Email: true,
        Telefonszam: true,
        Nem: true,
        Munkakor: true,
        Admin: true,
        FelhasznaloNev: true,
        createdAt: true
      },
      orderBy: { DNev: 'asc' }
    });

    return NextResponse.json(dolgozok);
  } catch (error) {
    console.error('GET dolgozok error:', error);
    return NextResponse.json({ error: 'Szerver hiba' }, { status: 500 });
  }
}

// POST - Create new worker
export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value;
    const decoded = verifyToken(token);

    if (!decoded || !decoded.Admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { DNev, Email, Telefonszam, Nem, Munkakor, Admin, FelhasznaloNev, Jelszo } = await request.json();

    if (!DNev || !Email || !FelhasznaloNev || !Jelszo) {
      return NextResponse.json({ error: 'Kötelező mezők hiányoznak' }, { status: 400 });
    }

    const jelszoHash = await hashPassword(Jelszo);

    const dolgozo = await db.dolgozok.create({
      data: {
        DNev,
        Email,
        Telefonszam: Telefonszam || '',
        Nem: Nem || '',
        Munkakor: Munkakor || 'dolgozó',
        Admin: Admin || false,
        FelhasznaloNev,
        JelszoHash: jelszoHash
      },
      select: {
        DID: true,
        DNev: true,
        Email: true,
        Telefonszam: true,
        Nem: true,
        Munkakor: true,
        Admin: true,
        FelhasznaloNev: true,
        createdAt: true
      }
    });

    return NextResponse.json(dolgozo, { status: 201 });
  } catch (error) {
    console.error('POST dolgozok error:', error);
    return NextResponse.json({ error: 'Szerver hiba' }, { status: 500 });
  }
}