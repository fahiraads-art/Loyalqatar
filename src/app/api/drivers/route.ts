import { NextRequest, NextResponse } from "next/server";
import { isDeskAuthenticated } from "@/lib/auth/deskAuth";
import { apiError, handleUnexpectedApiError, zodToFieldErrors } from "@/lib/api/errors";
import { prisma } from "@/lib/db/prisma";
import { ensureDatabaseSeeded } from "@/lib/db/seedData";
import { computeDriverState } from "@/lib/orders/engine";
import { patchDriverSchema } from "@/lib/validation/schemas";

export async function GET() {
  try {
    const authed = await isDeskAuthenticated();
    if (!authed) {
      return apiError(401, "UNAUTHORIZED", "Staff authentication is required.");
    }

    await ensureDatabaseSeeded();
    const [drivers, activeOrders] = await Promise.all([
      prisma.driver.findMany({ orderBy: { id: "asc" } }),
      prisma.order.findMany({
        where: { status: { lt: 4 } },
        select: { driverId: true, status: true },
      }),
    ]);

    return NextResponse.json({
      drivers: drivers.map((d) => ({
        ...d,
        state: computeDriverState(d, activeOrders),
      })),
    });
  } catch (err) {
    return handleUnexpectedApiError("GET /api/drivers", err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const authed = await isDeskAuthenticated();
    if (!authed) {
      return apiError(401, "UNAUTHORIZED", "Staff authentication is required.");
    }

    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return apiError(400, "INVALID_JSON", "Request body must be valid JSON.");
    }

    const parsed = patchDriverSchema.safeParse(rawBody);
    if (!parsed.success) {
      return apiError(
        400,
        "VALIDATION_ERROR",
        "Invalid driver update.",
        zodToFieldErrors(parsed.error)
      );
    }

    const { driverId, offline } = parsed.data;
    const driver = await prisma.driver.findUnique({ where: { id: driverId } });
    if (!driver) {
      return apiError(404, "DRIVER_NOT_FOUND", "Driver not found.");
    }

    const activeOrders = await prisma.order.findMany({
      where: { status: { lt: 4 } },
      select: { driverId: true, status: true },
    });

    if (offline && activeOrders.some((o) => o.driverId === driverId)) {
      return apiError(
        409,
        "DRIVER_BUSY",
        "Cannot set a driver offline while they are assigned to an active delivery."
      );
    }

    const updated = await prisma.driver.update({
      where: { id: driverId },
      data: { offline },
    });

    return NextResponse.json({
      driver: {
        ...updated,
        state: computeDriverState(updated, activeOrders),
      },
    });
  } catch (err) {
    return handleUnexpectedApiError("PATCH /api/drivers", err);
  }
}
