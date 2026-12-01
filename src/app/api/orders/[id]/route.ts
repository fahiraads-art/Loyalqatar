import { NextRequest, NextResponse } from "next/server";
import { isDeskAuthenticated } from "@/lib/auth/deskAuth";
import { apiError, handleUnexpectedApiError, zodToFieldErrors } from "@/lib/api/errors";
import { prisma } from "@/lib/db/prisma";
import { computeDriverState, pickFreeDriver, serializeOrder } from "@/lib/orders/engine";
import { patchOrderSchema } from "@/lib/validation/schemas";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const authed = await isDeskAuthenticated();
    if (!authed) {
      return apiError(401, "UNAUTHORIZED", "Staff authentication is required.");
    }

    const { id } = await context.params;

    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return apiError(400, "INVALID_JSON", "Request body must be valid JSON.");
    }

    const parsed = patchOrderSchema.safeParse(rawBody);
    if (!parsed.success) {
      return apiError(
        400,
        "VALIDATION_ERROR",
        "Invalid order update payload.",
        zodToFieldErrors(parsed.error)
      );
    }

    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) {
      return apiError(404, "ORDER_NOT_FOUND", `Order ${id} was not found.`);
    }

    const { action, driverId } = parsed.data;
    const now = new Date();

    if (driverId !== undefined && action !== "advance") {
      if (order.status >= 3) {
        return apiError(
          409,
          "INVALID_STATUS_TRANSITION",
          "Cannot reassign driver once the order is on the way or delivered."
        );
      }

      if (driverId !== null && driverId !== "") {
        const driver = await prisma.driver.findUnique({ where: { id: driverId } });
        if (!driver) {
          return apiError(404, "DRIVER_NOT_FOUND", "Selected driver was not found.");
        }
        const activeOrders = await prisma.order.findMany({
          where: { status: { lt: 4 }, id: { not: order.id } },
          select: { driverId: true, status: true },
        });
        const state = computeDriverState(driver, activeOrders);
        if (state !== "free") {
          return apiError(
            409,
            "DRIVER_UNAVAILABLE",
            state === "off"
              ? "Cannot assign an offline driver."
              : "Selected driver is currently busy on another delivery."
          );
        }
      }

      const updated = await prisma.order.update({
        where: { id: order.id },
        data: { driverId: driverId || null },
        include: {
          driver: true,
          items: { include: { product: true } },
        },
      });

      return NextResponse.json({ order: serializeOrder(updated) });
    }

    if (action === "advance") {
      if (order.status >= 4) {
        return apiError(
          409,
          "INVALID_STATUS_TRANSITION",
          "Order has already been delivered."
        );
      }

      if (order.status === 2) {
        let nextDriverId = order.driverId;
        if (!nextDriverId) {
          const [drivers, activeOrders] = await Promise.all([
            prisma.driver.findMany(),
            prisma.order.findMany({
              where: { status: { lt: 4 } },
              select: { driverId: true, status: true },
            }),
          ]);
          const picked = pickFreeDriver(order.zoneId, drivers, activeOrders);
          if (!picked) {
            return apiError(
              409,
              "NO_DRIVER_AVAILABLE",
              "No driver available. Bring one online first."
            );
          }
          nextDriverId = picked.id;
        }

        const updated = await prisma.order.update({
          where: { id: order.id },
          data: {
            driverId: nextDriverId,
            status: 3,
            onwayAt: now,
            lastStepAt: now,
          },
          include: {
            driver: true,
            items: { include: { product: true } },
          },
        });
        return NextResponse.json({ order: serializeOrder(updated) });
      }

      const updated = await prisma.order.update({
        where: { id: order.id },
        data: {
          status: order.status + 1,
          lastStepAt: now,
        },
        include: {
          driver: true,
          items: { include: { product: true } },
        },
      });

      return NextResponse.json({ order: serializeOrder(updated) });
    }

    return apiError(400, "INVALID_ACTION", "Unsupported order update action.");
  } catch (err) {
    return handleUnexpectedApiError("PATCH /api/orders/[id]", err);
  }
}
