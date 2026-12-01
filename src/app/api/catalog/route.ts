import { NextResponse } from "next/server";
import { getPaymentFlags } from "@/lib/config";
import { handleUnexpectedApiError } from "@/lib/api/errors";
import { prisma } from "@/lib/db/prisma";
import { ensureDatabaseSeeded } from "@/lib/db/seedData";

export async function GET() {
  try {
    await ensureDatabaseSeeded();

    const [categories, zones, stores, products, settings] = await Promise.all([
      prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.zone.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.store.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.product.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.appSetting.findUnique({ where: { id: "default" } }),
    ]);

    return NextResponse.json({
      categories,
      zones,
      stores,
      products,
      settings: {
        freeOver: settings?.freeOver ?? 100,
        svcFee: settings?.svcFee ?? 2,
        demoMode: settings?.demoMode ?? true,
      },
      paymentFlags: getPaymentFlags(),
    });
  } catch (err) {
    return handleUnexpectedApiError("GET /api/catalog", err);
  }
}
