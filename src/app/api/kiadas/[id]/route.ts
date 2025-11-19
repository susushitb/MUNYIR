import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

// PUT - Return clothing (update VisszaDatum)
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = request.cookies.get('auth-token')?.value;
    const decoded = verifyToken(token);

    if (!decoded || (!decoded.Admin && !decoded.Munkakor.toLowerCase().includes('manager'))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const kiadasId = parseInt(params.id);

    // Get the issue record
    const kiadas = await db.ruhaKiBe.findUnique({
      where: { KiadasID: kiadasId },
      include: { Ruha: true }
    });

    if (!kiadas) {
      return NextResponse.json({ error: 'Kiadási rekord nem található' }, { status: 404 });
    }

    if (kiadas.VisszaDatum) {
      return NextResponse.json({ error: 'Ez a ruha már visszahozva' }, { status: 400 });
    }

    // Update the return date
    const updatedKiadas = await db.ruhaKiBe.update({
      where: { KiadasID: kiadasId },
      data: { VisszaDatum: new Date() },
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

    // Update inventory (add back to stock)
    await db.ruhak.update({
      where: { KID: kiadas.KID },
      data: {
        Mennyiseg: kiadas.Ruha.Mennyiseg + kiadas.Mennyiseg
      }
    });

    return NextResponse.json(updatedKiadas);
  } catch (error) {
    console.error('PUT kiadas return error:', error);
    return NextResponse.json({ error: 'Szerver hiba' }, { status: 500 });
  }
}