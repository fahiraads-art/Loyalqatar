import { DEMO_STEP_MS, RIDE_MS } from "@/lib/constants";
import { prisma } from "@/lib/db/prisma";

export type DriverComputedState = "free" | "busy" | "off";

export function computeDriverState(
  driver: { id: string; offline: boolean },
  activeOrders: { driverId: string | null; status: number }[]
): DriverComputedState {
  if (driver.offline) return "off";
  const busy = activeOrders.some(
    (o) => o.driverId === driver.id && o.status < 4
  );
  return busy ? "busy" : "free";
}

export function pickFreeDriver(
  zoneId: string,
  drivers: { id: string; zoneId: string | null; offline: boolean }[],
  activeOrders: { driverId: string | null; status: number }[]
) {
  const freePool = drivers.filter(
    (d) => computeDriverState(d, activeOrders) === "free"
  );
  if (freePool.length === 0) return null;
  const preferred = freePool.find((d) => d.zoneId === zoneId);
  return preferred ?? freePool[0];
}

export async function runDemoTickIfEnabled(): Promise<boolean> {
  const setting = await prisma.appSetting.findUnique({
    where: { id: "default" },
  });
  if (!setting?.demoMode) return false;

  const nowMs = Date.now();
  const nowDate = new Date(nowMs);
  let changed = false;

  const activeOrders = await prisma.order.findMany({
    where: { status: { lt: 4 } },
    orderBy: { seq: "desc" },
  });

  if (activeOrders.length === 0) return false;

  const drivers = await prisma.driver.findMany();

  // First, complete any "On the way" orders whose ride duration elapsed
  for (const o of activeOrders) {
    if (o.status === 3 && o.onwayAt && nowMs - o.onwayAt.getTime() >= RIDE_MS) {
      await prisma.order.update({
        where: { id: o.id },
        data: { status: 4, lastStepAt: nowDate },
      });
      o.status = 4;
      changed = true;
    }
  }

  // Advance customer's orders ("isMine") every ~7s
  for (const o of activeOrders) {
    if (!o.isMine || o.status >= 3) continue;
    const elapsed = nowMs - o.lastStepAt.getTime();
    if (elapsed <= DEMO_STEP_MS) continue;

    if (o.status === 2) {
      let assignedDriverId = o.driverId;
      if (!assignedDriverId) {
        const picked = pickFreeDriver(o.zoneId, drivers, activeOrders);
        if (!picked) {
          continue; // Wait until a driver comes free
        }
        assignedDriverId = picked.id;
      }
      await prisma.order.update({
        where: { id: o.id },
        data: {
          driverId: assignedDriverId,
          status: 3,
          onwayAt: nowDate,
          lastStepAt: nowDate,
        },
      });
      o.driverId = assignedDriverId;
      o.status = 3;
      changed = true;
    } else {
      const nextStatus = o.status + 1;
      await prisma.order.update({
        where: { id: o.id },
        data: {
          status: nextStatus,
          lastStepAt: nowDate,
        },
      });
      o.status = nextStatus;
      changed = true;
    }
  }

  return changed;
}

export function serializeOrder<
  T extends {
    onwayAt: Date | null;
    lastStepAt: Date;
    placedAt: Date;
  },
>(order: T) {
  return {
    ...order,
    onwayAt: order.onwayAt ? order.onwayAt.toISOString() : null,
    lastStepAt: order.lastStepAt.toISOString(),
    placedAt: order.placedAt.toISOString(),
  };
}
