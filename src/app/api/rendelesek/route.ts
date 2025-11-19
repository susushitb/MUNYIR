import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

// GET - List all orders
export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value;
    const decoded = verifyToken(token);

    if (!decoded) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const kid = searchParams.get('kid');

    const where: any = {};
    if (status) where.Status = status;
    if (kid) where.KID = parseInt(kid);

    const rendelesek = await db.rendelesek.findMany({
      where,
      include: {
        Ruha: {
          select: {
            KID: true,
            Fajta: true,
            Szin: true,
            Meret: true
          }
        },
        Dolgozo: {
          select: {
            DID: true,
            DNev: true,
            Email: true
          }
        }
      },
      orderBy: { RDatum: 'desc' }
    });

    return NextResponse.json(rendelesek);
  } catch (error) {
    console.error('GET rendelesek error:', error);
    return NextResponse.json({ error: 'Szerver hiba' }, { status: 500 });
  }
}

// POST - Create new order
export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value;
    const decoded = verifyToken(token);

    if (!decoded || !(decoded.Admin || decoded.Munkakor.toLowerCase().includes('manager') || decoded.Munkakor.toLowerCase().includes('vezető'))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { KID, Mennyiseg } = await request.json();

    if (!KID || !Mennyiseg) {
      return NextResponse.json({ error: 'Minden mező kötelező' }, { status: 400 });
    }

    const rendeles = await db.rendelesek.create({
      data: {
        KID: parseInt(KID),
        RDatum: new Date(),
        Mennyiseg: parseInt(Mennyiseg),
        Status: 'függőben',
        DID: decoded.DID
      },
      include: {
        Ruha: {
          select: {
            KID: true,
            Fajta: true,
            Szin: true,
            Meret: true
          }
        },
        Dolgozo: {
          select: {
            DID: true,
            DNev: true,
            Email: true
          }
        }
      }
    });

    return NextResponse.json(rendeles, { status: 201 });
  } catch (error) {
    console.error('POST rendelesek error:', error);
    return NextResponse.json({ error: 'Szerver hiba' }, { status: 500 });
  }
}