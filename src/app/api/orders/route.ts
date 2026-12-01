import { NextRequest, NextResponse } from "next/server";
import { isDeskAuthenticated } from "@/lib/auth/deskAuth";
import { apiError, handleUnexpectedApiError, zodToFieldErrors } from "@/lib/api/errors";
import { getPaymentFlags } from "@/lib/config";
import { prisma } from "@/lib/db/prisma";
import { ensureDatabaseSeeded } from "@/lib/db/seedData";
import { runDemoTickIfEnabled, serializeOrder } from "@/lib/orders/engine";
import { getPaymentProvider } from "@/lib/payments";
import { calculateStoreOrderPricing, isValidPromoCode } from "@/lib/pricing";
import { createOrdersPayloadSchema } from "@/lib/validation/schemas";

export async function GET(req: NextRequest) {
  try {
    await ensureDatabaseSeeded();
    const mineOnly = req.nextUrl.searchParams.get("mine") === "true";

    if (!mineOnly) {
      const authed = await isDeskAuthenticated();
      if (!authed) {
        return apiError(401, "UNAUTHORIZED", "Staff authentication is required.");
      }
    }

    await runDemoTickIfEnabled();

    const orders = await prisma.order.findMany({
      where: mineOnly ? { isMine: true } : undefined,
      include: {
        driver: true,
        items: {
          include: {
            product: true,
          },
        },
      },
      orderBy: { seq: "desc" },
    });

    return NextResponse.json({
      orders: orders.map(serializeOrder),
    });
  } catch (err) {
    return handleUnexpectedApiError("GET /api/orders", err);
  }
}

export async function POST(req: NextRequest) {
  try {
    await ensureDatabaseSeeded();

    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return apiError(400, "INVALID_JSON", "Request body must be valid JSON.");
    }

    const parsed = createOrdersPayloadSchema.safeParse(rawBody);
    if (!parsed.success) {
      return apiError(
        400,
        "VALIDATION_ERROR",
        "Please complete the highlighted fields.",
        zodToFieldErrors(parsed.error)
      );
    }

    const data = parsed.data;
    const flags = getPaymentFlags();
    const paymentProvider = getPaymentProvider();

    if (!flags.paymentsEnabled && !flags.codEnabled) {
      return apiError(
        400,
        "PAYMENTS_COMING_SOON",
        "Online payment is coming soon. Orders cannot be placed yet."
      );
    }

    const chosenMethod = data.paymentMethod ?? (flags.codEnabled ? "cod" : undefined);
    if (!chosenMethod || !paymentProvider.isMethodSelectable(chosenMethod, flags)) {
      return apiError(
        400,
        "PAYMENT_METHOD_DISABLED",
        "Selected payment method is not available yet.",
        { paymentMethod: "errPayDisabled" }
      );
    }

    const zone = await prisma.zone.findUnique({ where: { id: data.zoneId } });
    if (!zone) {
      return apiError(400, "INVALID_ZONE", "Selected delivery area does not exist.", {
        zoneId: "errZoneRequired",
      });
    }

    const productIds = Array.from(new Set(data.items.map((i) => i.productId)));
    const dbProducts = await prisma.product.findMany({
      where: { id: { in: productIds } },
    });

    if (dbProducts.length !== productIds.length) {
      return apiError(
        400,
        "INVALID_PRODUCTS",
        "One or more items in your basket are no longer available."
      );
    }

    const productMap = new Map(dbProducts.map((p) => [p.id, p]));

    // Aggregate quantities per product & group by store
    const qtyByProduct = new Map<string, number>();
    for (const item of data.items) {
      const nextQty = (qtyByProduct.get(item.productId) ?? 0) + item.quantity;
      if (nextQty < 1 || nextQty > 99) {
        return apiError(
          400,
          "INVALID_QUANTITY",
          "Item quantity must be between 1 and 99."
        );
      }
      qtyByProduct.set(item.productId, nextQty);
    }

    const storeGroups = new Map<
      string,
      { productId: string; unitPrice: number; quantity: number }[]
    >();
    for (const [pid, quantity] of qtyByProduct.entries()) {
      const product = productMap.get(pid)!;
      const list = storeGroups.get(product.storeId) ?? [];
      list.push({ productId: pid, unitPrice: product.price, quantity });
      storeGroups.set(product.storeId, list);
    }

    const setting = await prisma.appSetting.findUnique({ where: { id: "default" } });
    const freeOver = setting?.freeOver ?? 100;
    const svcFee = setting?.svcFee ?? 2;

    const recalculated =
      (data.expectedFreeOver !== undefined && data.expectedFreeOver !== freeOver) ||
      (data.expectedSvcFee !== undefined && data.expectedSvcFee !== svcFee) ||
      (data.expectedZoneFee !== undefined && data.expectedZoneFee !== zone.fee);

    const promoApplied = isValidPromoCode(data.promoCode);

    const groupEntries = Array.from(storeGroups.entries());
    const grandTotal = groupEntries.reduce((sum, [, items]) => {
      const pr = calculateStoreOrderPricing(
        items,
        zone.fee,
        freeOver,
        svcFee,
        promoApplied
      );
      return sum + pr.total;
    }, 0);

    const authResult = await paymentProvider.authorize(
      {
        method: chosenMethod,
        amountQar: grandTotal,
        orderIds: [],
        customerName: data.customerName,
      },
      flags
    );

    if (!authResult.ok) {
      return apiError(400, authResult.code, authResult.message);
    }

    const createdOrders = await prisma.$transaction(async (tx) => {
      const currentSetting = await tx.appSetting.upsert({
        where: { id: "default" },
        update: {},
        create: { id: "default", freeOver, svcFee, demoMode: true, orderSeq: 1041 },
      });

      let seq = currentSetting.orderSeq;
      const now = new Date();
      const results = [];

      for (const [storeId, items] of groupEntries) {
        seq += 1;
        const orderId = `LY-${seq}`;
        const pr = calculateStoreOrderPricing(
          items,
          zone.fee,
          freeOver,
          svcFee,
          promoApplied
        );

        const created = await tx.order.create({
          data: {
            id: orderId,
            seq,
            storeId,
            zoneId: zone.id,
            customerName: data.customerName,
            phone: data.phone,
            address: data.address,
            notes: data.notes,
            deliverySlot: data.deliverySlot,
            paymentMethod: authResult.method,
            paid: authResult.paid,
            status: 0,
            isMine: true,
            driverId: null,
            onwayAt: null,
            lastStepAt: now,
            placedAt: now,
            subtotal: pr.sub,
            deliveryFee: pr.fee,
            serviceFee: pr.svc,
            discount: pr.disc,
            total: pr.total,
            eta: zone.eta,
            promoCode: promoApplied ? "LOYAL10" : null,
            items: {
              create: items.map((item) => ({
                productId: item.productId,
                unitPrice: item.unitPrice,
                quantity: item.quantity,
              })),
            },
          },
          include: {
            driver: true,
            items: {
              include: {
                product: true,
              },
            },
          },
        });
        results.push(created);
      }

      await tx.appSetting.update({
        where: { id: "default" },
        data: { orderSeq: seq },
      });

      return results;
    });

    return NextResponse.json(
      {
        orders: createdOrders.map(serializeOrder),
        recalculated,
      },
      { status: 201 }
    );
  } catch (err) {
    return handleUnexpectedApiError("POST /api/orders", err);
  }
}
