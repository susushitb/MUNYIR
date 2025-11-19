import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyToken, hashPassword } from '@/lib/auth';

// PUT - Update worker
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = request.cookies.get('auth-token')?.value;
    const decoded = verifyToken(token);

    if (!decoded || (!decoded.Admin && decoded.DID !== parseInt(params.id))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { DNev, Email, Telefonszam, Nem, Munkakor, Admin, FelhasznaloNev, Jelszo } = await request.json();
    const did = parseInt(params.id);

    const updateData: any = {};
    if (DNev !== undefined) updateData.DNev = DNev;
    if (Email !== undefined) updateData.Email = Email;
    if (Telefonszam !== undefined) updateData.Telefonszam = Telefonszam;
    if (Nem !== undefined) updateData.Nem = Nem;
    if (Munkakor !== undefined) updateData.Munkakor = Munkakor;
    if (Admin !== undefined && decoded.Admin) updateData.Admin = Admin;
    if (FelhasznaloNev !== undefined) updateData.FelhasznaloNev = FelhasznaloNev;
    if (Jelszo !== undefined) {
      updateData.JelszoHash = await hashPassword(Jelszo);
    }

    const dolgozo = await db.dolgozok.update({
      where: { DID: did },
      data: updateData,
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

    return NextResponse.json(dolgozo);
  } catch (error) {
    console.error('PUT dolgozok error:', error);
    return NextResponse.json({ error: 'Szerver hiba' }, { status: 500 });
  }
}

// DELETE - Delete worker
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = request.cookies.get('auth-token')?.value;
    const decoded = verifyToken(token);

    if (!decoded || !decoded.Admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const did = parseInt(params.id);

    await db.dolgozok.delete({
      where: { DID: did }
    });

    return NextResponse.json({ message: 'Dolgozó törölve' });
  } catch (error) {
    console.error('DELETE dolgozok error:', error);
    return NextResponse.json({ error: 'Szerver hiba' }, { status: 500 });
  }
}