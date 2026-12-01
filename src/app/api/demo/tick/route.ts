import { NextResponse } from "next/server";
import { handleUnexpectedApiError } from "@/lib/api/errors";
import { ensureDatabaseSeeded } from "@/lib/db/seedData";
import { runDemoTickIfEnabled } from "@/lib/orders/engine";

export async function POST() {
  try {
    await ensureDatabaseSeeded();
    const updated = await runDemoTickIfEnabled();
    return NextResponse.json({ updated });
  } catch (err) {
    return handleUnexpectedApiError("POST /api/demo/tick", err);
  }
}
