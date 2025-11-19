import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

// GET - Generate reports
export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value;
    const decoded = verifyToken(token);

    if (!decoded) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    let report: any = {};

    switch (type) {
      case 'inventory':
        // Current inventory status
        const inventory = await db.ruhak.findMany({
          orderBy: { Fajta: 'asc' }
        });
        
        const inventorySummary = inventory.reduce((acc: any, item) => {
          const key = `${item.Fajta} - ${item.Szin} - ${item.Meret}`;
          if (!acc[key]) {
            acc[key] = {
              Fajta: item.Fajta,
              Szin: item.Szin,
              Meret: item.Meret,
              OsszMennyiseg: 0
            };
          }
          acc[key].OsszMennyiseg += item.Mennyiseg;
          return acc;
        }, {});

        report.inventory = Object.values(inventorySummary);
        break;

      case 'workerClothing':
        // Clothing issued to each worker
        const workerClothing = await db.ruhaKiBe.findMany({
          where: {
            VisszaDatum: null
          },
          include: {
            Dolgozo: {
              select: {
                DID: true,
                DNev: true,
                Munkakor: true
              }
            },
            Ruha: {
              select: {
                Fajta: true,
                Szin: true,
                Meret: true
              }
            }
          },
          orderBy: { Dolgozo: { DNev: 'asc' } }
        });

        report.workerClothing = workerClothing.reduce((acc: any, item) => {
          const worker = item.Dolgozo.DNev;
          if (!acc[worker]) {
            acc[worker] = {
              Dolgozo: item.Dolgozo,
              Ruhak: []
            };
          }
          acc[worker].Ruhak.push({
            Fajta: item.Ruha.Fajta,
            Szin: item.Ruha.Szin,
            Meret: item.Ruha.Meret,
            Mennyiseg: item.Mennyiseg,
            KiadasDatum: item.KiadasDatum
          });
          return acc;
        }, {});
        break;

      case 'orders':
        // Orders by status
        const orders = await db.rendelesek.findMany({
          include: {
            Ruha: {
              select: {
                Fajta: true,
                Szin: true,
                Meret: true
              }
            },
            Dolgozo: {
              select: {
                DNev: true
              }
            }
          },
          orderBy: { RDatum: 'desc' }
        });

        const ordersByStatus = orders.reduce((acc: any, order) => {
          if (!acc[order.Status]) {
            acc[order.Status] = [];
          }
          acc[order.Status].push(order);
          return acc;
        }, {});

        report.ordersByStatus = ordersByStatus;
        break;

      case 'activity':
        // Activity log within date range
        const dateFilter: any = {};
        if (startDate) {
          dateFilter.gte = new Date(startDate);
        }
        if (endDate) {
          dateFilter.lte = new Date(endDate);
        }

        const activity = await db.ruhaKiBe.findMany({
          where: {
            KiadasDatum: dateFilter
          },
          include: {
            Dolgozo: {
              select: {
                DNev: true
              }
            },
            Ruha: {
              select: {
                Fajta: true,
                Szin: true,
                Meret: true
              }
            }
          },
          orderBy: { KiadasDatum: 'desc' }
        });

        report.activity = activity;
        break;

      default:
        return NextResponse.json({ error: 'Érvénytelen riport típus' }, { status: 400 });
    }

    return NextResponse.json(report);
  } catch (error) {
    console.error('GET reports error:', error);
    return NextResponse.json({ error: 'Szerver hiba' }, { status: 500 });
  }
}