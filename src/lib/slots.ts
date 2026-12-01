export interface DeliverySlotOption {
  value: string;
  timeRange: string;
  startEpochMs: number;
  passed: boolean;
}

function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

/**
 * Generates delivery slots matching the reference (4 one-hour windows starting 2 hours from now).
 * Encodes start epoch in value ("slot:<epochMs>|<range>") so expired slots can be detected and blocked.
 */
export function buildDeliverySlots(now: Date = new Date()): DeliverySlotOption[] {
  const base = new Date(now);
  base.setMinutes(0, 0, 0);
  const currentHourStartMs = base.getTime();
  const out: DeliverySlotOption[] = [];

  for (let i = 0; i < 4; i++) {
    const startMs = currentHourStartMs + (2 + i) * 3600 * 1000;
    const startDate = new Date(startMs);
    const a = startDate.getHours();
    const b = (a + 1) % 24;
    const timeRange = `${pad2(a)}:00 – ${pad2(b)}:00`;
    out.push({
      value: `slot:${startMs}|${timeRange}`,
      timeRange,
      startEpochMs: startMs,
      passed: startMs <= now.getTime(),
    });
  }

  return out;
}

export function isDeliverySlotExpired(value: string, nowMs: number = Date.now()): boolean {
  if (!value || value === "asap") return false;
  if (!value.startsWith("slot:")) return true;
  const pipeIdx = value.indexOf("|");
  const rawTs = pipeIdx > -1 ? value.slice(5, pipeIdx) : value.slice(5);
  const ts = Number(rawTs);
  if (!Number.isFinite(ts) || ts <= 0) return true;
  return ts <= nowMs;
}
