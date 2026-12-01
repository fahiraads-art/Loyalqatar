import { NextRequest, NextResponse } from "next/server";
import { isDeskAuthenticated } from "@/lib/auth/deskAuth";
import { apiError, handleUnexpectedApiError, zodToFieldErrors } from "@/lib/api/errors";
import { prisma } from "@/lib/db/prisma";
import { ensureDatabaseSeeded } from "@/lib/db/seedData";
import { patchZonesOrSettingsSchema } from "@/lib/validation/schemas";

export async function GET() {
  try {
    await ensureDatabaseSeeded();
    const [zones, settings] = await Promise.all([
      prisma.zone.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.appSetting.findUnique({ where: { id: "default" } }),
    ]);

    return NextResponse.json({
      zones,
      settings: {
        freeOver: settings?.freeOver ?? 100,
        svcFee: settings?.svcFee ?? 2,
        demoMode: settings?.demoMode ?? true,
      },
    });
  } catch (err) {
    return handleUnexpectedApiError("GET /api/zones", err);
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

    const parsed = patchZonesOrSettingsSchema.safeParse(rawBody);
    if (!parsed.success) {
      return apiError(
        400,
        "VALIDATION_ERROR",
        "Fees and thresholds must be valid non-negative numbers and ETAs must be positive.",
        zodToFieldErrors(parsed.error)
      );
    }

    const data = parsed.data;

    if (data.zoneId) {
      const zone = await prisma.zone.findUnique({ where: { id: data.zoneId } });
      if (!zone) {
        return apiError(404, "ZONE_NOT_FOUND", "Delivery zone not found.");
      }

      await prisma.zone.update({
        where: { id: data.zoneId },
        data: {
          ...(data.fee !== undefined ? { fee: data.fee } : {}),
          ...(data.eta !== undefined ? { eta: data.eta } : {}),
        },
      });
    }

    if (
      data.freeOver !== undefined ||
      data.svcFee !== undefined ||
      data.demoMode !== undefined
    ) {
      await prisma.appSetting.upsert({
        where: { id: "default" },
        update: {
          ...(data.freeOver !== undefined ? { freeOver: data.freeOver } : {}),
          ...(data.svcFee !== undefined ? { svcFee: data.svcFee } : {}),
          ...(data.demoMode !== undefined ? { demoMode: data.demoMode } : {}),
        },
        create: {
          id: "default",
          freeOver: data.freeOver ?? 100,
          svcFee: data.svcFee ?? 2,
          demoMode: data.demoMode ?? true,
          orderSeq: 1041,
        },
      });
    }

    const [zones, settings] = await Promise.all([
      prisma.zone.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.appSetting.findUnique({ where: { id: "default" } }),
    ]);

    return NextResponse.json({
      zones,
      settings: {
        freeOver: settings?.freeOver ?? 100,
        svcFee: settings?.svcFee ?? 2,
        demoMode: settings?.demoMode ?? true,
      },
    });
  } catch (err) {
    return handleUnexpectedApiError("PATCH /api/zones", err);
  }
}
