import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

// PUT - Update clothing item
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = request.cookies.get('auth-token')?.value;
    const decoded = verifyToken(token);

    if (!decoded || !decoded.Admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { Fajta, Szin, Meret, Mennyiseg } = await request.json();
    const kid = parseInt(params.id);

    const ruha = await db.ruhak.update({
      where: { KID: kid },
      data: {
        ...(Fajta && { Fajta }),
        ...(Szin && { Szin }),
        ...(Meret && { Meret }),
        ...(Mennyiseg !== undefined && { Mennyiseg: parseInt(Mennyiseg) })
      }
    });

    return NextResponse.json(ruha);
  } catch (error) {
    console.error('PUT ruhak error:', error);
    return NextResponse.json({ error: 'Szerver hiba' }, { status: 500 });
  }
}

// DELETE - Delete clothing item
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = request.cookies.get('auth-token')?.value;
    const decoded = verifyToken(token);

    if (!decoded || !decoded.Admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const kid = parseInt(params.id);

    await db.ruhak.delete({
      where: { KID: kid }
    });

    return NextResponse.json({ message: 'Ruha törölve' });
  } catch (error) {
    console.error('DELETE ruhak error:', error);
    return NextResponse.json({ error: 'Szerver hiba' }, { status: 500 });
  }
}