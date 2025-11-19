import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

// PUT - Update order status
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = request.cookies.get('auth-token')?.value;
    const decoded = verifyToken(token);

    if (!decoded || !decoded.Admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { Status } = await request.json();
    const rid = parseInt(params.id);

    if (!Status || !['függőben', 'jóváhagyva', 'teljesítve', 'elutasítva'].includes(Status)) {
      return NextResponse.json({ error: 'Érvénytelen státusz' }, { status: 400 });
    }

    const rendeles = await db.rendelesek.findUnique({
      where: { RID: rid },
      include: { Ruha: true }
    });

    if (!rendeles) {
      return NextResponse.json({ error: 'Rendelés nem található' }, { status: 404 });
    }

    const updatedRendeles = await db.rendelesek.update({
      where: { RID: rid },
      data: { Status },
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

    // If order is approved and fulfilled, update inventory (subtract ordered amount)
    if (Status === 'teljesítve' && rendeles.Status !== 'teljesítve') {
      const newQuantity = Math.max(0, rendeles.Ruha.Mennyiseg - rendeles.Mennyiseg);
      await db.ruhak.update({
        where: { KID: rendeles.KID },
        data: {
          Mennyiseg: newQuantity
        }
      });
    }

    return NextResponse.json(updatedRendeles);
  } catch (error) {
    console.error('PUT rendelesek error:', error);
    return NextResponse.json({ error: 'Szerver hiba' }, { status: 500 });
  }
}

// DELETE - Delete order
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = request.cookies.get('auth-token')?.value;
    const decoded = verifyToken(token);

    if (!decoded || !decoded.Admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const rid = parseInt(params.id);

    await db.rendelesek.delete({
      where: { RID: rid }
    });

    return NextResponse.json({ message: 'Rendelés törölve' });
  } catch (error) {
    console.error('DELETE rendelesek error:', error);
    return NextResponse.json({ error: 'Szerver hiba' }, { status: 500 });
  }
}