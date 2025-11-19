import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

// GET - List all issue/return records
export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value;
    const decoded = verifyToken(token);

    if (!decoded) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const did = searchParams.get('did');
    const kid = searchParams.get('kid');
    const onlyActive = searchParams.get('onlyActive');

    const where: any = {};
    if (did) where.DID = parseInt(did);
    if (kid) where.KID = parseInt(kid);
    if (onlyActive === 'true') where.VisszaDatum = null;

    const kiadasok = await db.ruhaKiBe.findMany({
      where,
      include: {
        Dolgozo: {
          select: {
            DID: true,
            DNev: true,
            Email: true
          }
        },
        Ruha: {
          select: {
            KID: true,
            Fajta: true,
            Szin: true,
            Meret: true
          }
        }
      },
      orderBy: { KiadasDatum: 'desc' }
    });

    return NextResponse.json(kiadasok);
  } catch (error) {
    console.error('GET kiadas error:', error);
    return NextResponse.json({ error: 'Szerver hiba' }, { status: 500 });
  }
}

// POST - Issue clothing to worker
export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value;
    const decoded = verifyToken(token);

    if (!decoded || (!decoded.Admin && !decoded.Munkakor.toLowerCase().includes('manager'))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { DID, KID, Mennyiseg } = await request.json();

    if (!DID || !KID || !Mennyiseg) {
      return NextResponse.json({ error: 'Minden mező kötelező' }, { status: 400 });
    }

    // Check if enough clothing is available
    const ruha = await db.ruhak.findUnique({
      where: { KID: parseInt(KID) }
    });

    if (!ruha || ruha.Mennyiseg < parseInt(Mennyiseg)) {
      return NextResponse.json({ error: 'Nincs elegendő mennyiség raktáron' }, { status: 400 });
    }

    // Create issue record
    const kiadas = await db.ruhaKiBe.create({
      data: {
        DID: parseInt(DID),
        KID: parseInt(KID),
        KiadasDatum: new Date(),
        Mennyiseg: parseInt(Mennyiseg)
      },
      include: {
        Dolgozo: {
          select: {
            DID: true,
            DNev: true,
            Email: true
          }
        },
        Ruha: {
          select: {
            KID: true,
            Fajta: true,
            Szin: true,
            Meret: true
          }
        }
      }
    });

    // Update inventory
    await db.ruhak.update({
      where: { KID: parseInt(KID) },
      data: {
        Mennyiseg: ruha.Mennyiseg - parseInt(Mennyiseg)
      }
    });

    return NextResponse.json(kiadas, { status: 201 });
  } catch (error) {
    console.error('POST kiadas error:', error);
    return NextResponse.json({ error: 'Szerver hiba' }, { status: 500 });
  }
}