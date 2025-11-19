import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/lib/auth';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create admin user
  const adminPassword = await hashPassword('admin123');
  const admin = await prisma.dolgozok.upsert({
    where: { FelhasznaloNev: 'admin' },
    update: {},
    create: {
      DNev: 'Admin Felhasználó',
      Email: 'admin@munyir.hu',
      Telefonszam: '+36301234567',
      Nem: 'férfi',
      Munkakor: 'Adminisztrátor',
      Admin: true,
      FelhasznaloNev: 'admin',
      JelszoHash: adminPassword,
    },
  });

  // Create manager user
  const managerPassword = await hashPassword('manager123');
  const manager = await prisma.dolgozok.upsert({
    where: { FelhasznaloNev: 'manager' },
    update: {},
    create: {
      DNev: 'Manager Felhasználó',
      Email: 'manager@munyir.hu',
      Telefonszam: '+36302345678',
      Nem: 'férfi',
      Munkakor: 'Manager',
      Admin: false,
      FelhasznaloNev: 'manager',
      JelszoHash: managerPassword,
    },
  });

  // Create regular worker
  const workerPassword = await hashPassword('worker123');
  const worker = await prisma.dolgozok.upsert({
    where: { FelhasznaloNev: 'worker' },
    update: {},
    create: {
      DNev: 'Minta Dolgozó',
      Email: 'worker@munyir.hu',
      Telefonszam: '+36303456789',
      Nem: 'nő',
      Munkakor: 'Dolgozó',
      Admin: false,
      FelhasznaloNev: 'worker',
      JelszoHash: workerPassword,
    },
  });

  // Create sample clothing items
  const clothingItems = [
    { Fajta: 'Munkaruház', Szin: 'kék', Meret: 'L', Mennyiseg: 50 },
    { Fajta: 'Munkaruház', Szin: 'kék', Meret: 'XL', Mennyiseg: 30 },
    { Fajta: 'Munkaruház', Szin: 'szürke', Meret: 'M', Mennyiseg: 25 },
    { Fajta: 'Munkanadrág', Szin: 'kék', Meret: 'L', Mennyiseg: 40 },
    { Fajta: 'Munkanadrág', Szin: 'kék', Meret: 'XL', Mennyiseg: 20 },
    { Fajta: 'Munkanadrág', Szin: 'szürke', Meret: 'M', Mennyiseg: 15 },
    { Fajta: 'Munkavédőcipő', Szin: 'fekete', Meret: '42', Mennyiseg: 20 },
    { Fajta: 'Munkavédőcipő', Szin: 'fekete', Meret: '43', Mennyiseg: 25 },
    { Fajta: 'Munkavédőcipő', Szin: 'fekete', Meret: '44', Mennyiseg: 20 },
    { Fajta: 'Sapka', Szin: 'narancs', Meret: 'Egy méret', Mennyiseg: 100 },
    { Fajta: 'Kesztyű', Szin: 'sárga', Meret: 'L', Mennyiseg: 200 },
    { Fajta: 'Kesztyű', Szin: 'sárga', Meret: 'XL', Mennyiseg: 150 },
  ];

  for (const item of clothingItems) {
    await prisma.ruhak.upsert({
      where: {
        Fajta_Szin_Meret: {
          Fajta: item.Fajta,
          Szin: item.Szin,
          Meret: item.Meret
        }
      },
      update: {},
      create: item,
    });
  }

  // Create sample orders
  const orders = [
    { KID: 1, Mennyiseg: 20, Status: 'függőben' },
    { KID: 2, Mennyiseg: 15, Status: 'jóváhagyva' },
    { KID: 3, Mennyiseg: 10, Status: 'teljesítve' },
  ];

  for (const order of orders) {
    await prisma.rendelesek.create({
      data: {
        ...order,
        RDatum: new Date(),
        DID: manager.DID,
      },
    });
  }

  console.log('Database seeded successfully!');
  console.log('Login credentials:');
  console.log('Admin: admin / admin123');
  console.log('Manager: manager / manager123');
  console.log('Worker: worker / worker123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });