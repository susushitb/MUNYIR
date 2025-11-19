import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

// GET - List all clothing items
export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value;
    const decoded = verifyToken(token);

    if (!decoded) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const fajta = searchParams.get('fajta');
    const szin = searchParams.get('szin');
    const meret = searchParams.get('meret');

    const where: any = {};
    if (fajta) where.Fajta = { contains: fajta };
    if (szin) where.Szin = { contains: szin };
    if (meret) where.Meret = { contains: meret };

    const ruhak = await db.ruhak.findMany({
      where,
      orderBy: { Fajta: 'asc' }
    });

    return NextResponse.json(ruhak);
  } catch (error) {
    console.error('GET ruhak error:', error);
    return NextResponse.json({ error: 'Szerver hiba' }, { status: 500 });
  }
}

// POST - Create new clothing item
export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value;
    const decoded = verifyToken(token);

    if (!decoded || !decoded.Admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { Fajta, Szin, Meret, Mennyiseg } = await request.json();

    if (!Fajta || !Szin || !Meret || Mennyiseg === undefined) {
      return NextResponse.json({ error: 'Minden mező kötelező' }, { status: 400 });
    }

    const ruha = await db.ruhak.create({
      data: {
        Fajta,
        Szin,
        Meret,
        Mennyiseg: parseInt(Mennyiseg)
      }
    });

    return NextResponse.json(ruha, { status: 201 });
  } catch (error) {
    console.error('POST ruhak error:', error);
    return NextResponse.json({ error: 'Szerver hiba' }, { status: 500 });
  }
}