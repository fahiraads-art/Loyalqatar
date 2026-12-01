import {
  SEED_CATEGORIES,
  SEED_DRIVERS,
  SEED_PRODUCTS,
  SEED_STORES,
  SEED_ZONES,
} from "@/lib/constants";
import { prisma } from "./prisma";

function calcOrderPricing(
  items: { price: number; q: number }[],
  zoneFee: number,
  freeOver: number,
  svcFee: number
) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.q, 0);
  const deliveryFee = subtotal >= freeOver ? 0 : zoneFee;
  const discount = 0;
  const total = subtotal + deliveryFee + svcFee - discount;
  return { subtotal, deliveryFee, serviceFee: svcFee, discount, total };
}

export async function seedDatabase(client = prisma) {
  const freeOver = 100;
  const svcFee = 2;

  await client.appSetting.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      freeOver,
      svcFee,
      demoMode: true,
      orderSeq: 1041,
    },
  });

  for (let i = 0; i < SEED_CATEGORIES.length; i++) {
    const c = SEED_CATEGORIES[i];
    await client.category.upsert({
      where: { id: c.id },
      update: { en: c.en, ar: c.ar, sortOrder: i },
      create: { id: c.id, en: c.en, ar: c.ar, sortOrder: i },
    });
  }

  for (let i = 0; i < SEED_ZONES.length; i++) {
    const z = SEED_ZONES[i];
    await client.zone.upsert({
      where: { id: z.id },
      update: { en: z.en, ar: z.ar, sortOrder: i },
      create: { id: z.id, en: z.en, ar: z.ar, fee: z.fee, eta: z.eta, sortOrder: i },
    });
  }

  for (let i = 0; i < SEED_STORES.length; i++) {
    const s = SEED_STORES[i];
    await client.store.upsert({
      where: { id: s.id },
      update: {
        categoryId: s.categoryId,
        en: s.en,
        ar: s.ar,
        rating: s.rating,
        eta: s.eta,
        sortOrder: i,
      },
      create: {
        id: s.id,
        categoryId: s.categoryId,
        en: s.en,
        ar: s.ar,
        rating: s.rating,
        eta: s.eta,
        sortOrder: i,
      },
    });
  }

  for (let i = 0; i < SEED_PRODUCTS.length; i++) {
    const p = SEED_PRODUCTS[i];
    await client.product.upsert({
      where: { id: p.id },
      update: {
        storeId: p.storeId,
        en: p.en,
        ar: p.ar,
        price: p.price,
        sortOrder: i,
      },
      create: {
        id: p.id,
        storeId: p.storeId,
        en: p.en,
        ar: p.ar,
        price: p.price,
        sortOrder: i,
      },
    });
  }

  for (const d of SEED_DRIVERS) {
    await client.driver.upsert({
      where: { id: d.id },
      update: { name: d.name, vehicle: d.vehicle, zoneId: d.zoneId },
      create: {
        id: d.id,
        name: d.name,
        vehicle: d.vehicle,
        zoneId: d.zoneId,
        offline: d.offline,
      },
    });
  }

  const existingOrderCount = await client.order.count();
  if (existingOrderCount === 0) {
    const prodMap = new Map(SEED_PRODUCTS.map((p) => [p.id, p]));
    const zoneMap = new Map(SEED_ZONES.map((z) => [z.id, z]));
    const now = Date.now();

    const seedOrders = [
      {
        id: "LY-1041",
        seq: 1041,
        storeId: "s2",
        items: [
          { pid: "p4", q: 2 },
          { pid: "p5", q: 1 },
        ],
        zoneId: "westbay",
        paymentMethod: "cod",
        status: 1,
        customerName: "You",
        isMine: true,
        driverId: null as string | null,
        onwayAgo: 0,
      },
      {
        id: "LY-1040",
        seq: 1040,
        storeId: "s1",
        items: [{ pid: "p1", q: 2 }],
        zoneId: "lusail",
        paymentMethod: "cod",
        status: 0,
        customerName: "Mariam A.",
        isMine: false,
        driverId: null,
        onwayAgo: 0,
      },
      {
        id: "LY-1039",
        seq: 1039,
        storeId: "s3",
        items: [
          { pid: "p7", q: 2 },
          { pid: "p10", q: 1 },
          { pid: "p9", q: 1 },
        ],
        zoneId: "pearl",
        paymentMethod: "card",
        status: 1,
        customerName: "Daniel R.",
        isMine: false,
        driverId: null,
        onwayAgo: 0,
      },
      {
        id: "LY-1038",
        seq: 1038,
        storeId: "s4",
        items: [
          { pid: "p11", q: 1 },
          { pid: "p13", q: 1 },
        ],
        zoneId: "sadd",
        paymentMethod: "naps",
        status: 2,
        customerName: "Hessa Al K.",
        isMine: false,
        driverId: null,
        onwayAgo: 0,
      },
      {
        id: "LY-1037",
        seq: 1037,
        storeId: "s5",
        items: [{ pid: "p14", q: 1 }],
        zoneId: "westbay",
        paymentMethod: "apple",
        status: 3,
        customerName: "Omar S.",
        isMine: false,
        driverId: "d1",
        onwayAgo: 9000,
      },
      {
        id: "LY-1036",
        seq: 1036,
        storeId: "s7",
        items: [{ pid: "p19", q: 1 }],
        zoneId: "msheireb",
        paymentMethod: "card",
        status: 4,
        customerName: "Priya N.",
        isMine: false,
        driverId: "d2",
        onwayAgo: 0,
      },
    ];

    for (const o of seedOrders) {
      const zone = zoneMap.get(o.zoneId)!;
      const pricedItems = o.items.map((item) => ({
        ...item,
        price: prodMap.get(item.pid)!.price,
      }));
      const pr = calcOrderPricing(pricedItems, zone.fee, freeOver, svcFee);
      const placedAt = new Date(now - 1000 * 60 * (o.status * 6 + 2));

      await client.order.upsert({
        where: { id: o.id },
        update: {},
        create: {
          id: o.id,
          seq: o.seq,
          storeId: o.storeId,
          zoneId: o.zoneId,
          customerName: o.customerName,
          paymentMethod: o.paymentMethod,
          paid: o.paymentMethod !== "cod",
          status: o.status,
          isMine: o.isMine,
          driverId: o.driverId,
          onwayAt: o.status === 3 ? new Date(now - o.onwayAgo) : null,
          lastStepAt: placedAt,
          placedAt,
          subtotal: pr.subtotal,
          deliveryFee: pr.deliveryFee,
          serviceFee: pr.serviceFee,
          discount: pr.discount,
          total: pr.total,
          eta: zone.eta,
          items: {
            create: pricedItems.map((item) => ({
              productId: item.pid,
              unitPrice: item.price,
              quantity: item.q,
            })),
          },
        },
      });
    }
  }
}

let seededOnce: Promise<void> | null = null;

export async function ensureDatabaseSeeded() {
  const count = await prisma.category.count();
  if (count > 0) return;
  if (!seededOnce) {
    seededOnce = seedDatabase().finally(() => {
      seededOnce = null;
    });
  }
  await seededOnce;
}
