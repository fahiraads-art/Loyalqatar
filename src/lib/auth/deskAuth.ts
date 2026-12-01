import crypto from "crypto";
import { cookies } from "next/headers";
import { getAdminPassword } from "@/lib/config";

export const DESK_COOKIE_NAME = "loyal_desk_session";

function computeSessionToken(password: string): string {
  return crypto
    .createHmac("sha256", password)
    .update("loyal-qatar-desk-session-v1")
    .digest("hex");
}

export function verifyAdminPassword(input: string): boolean {
  const expected = getAdminPassword();
  const a = Buffer.from(input, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function createDeskSessionToken(): string {
  return computeSessionToken(getAdminPassword());
}

export async function isDeskAuthenticated(): Promise<boolean> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(DESK_COOKIE_NAME)?.value;
    if (!token) return false;
    const expected = createDeskSessionToken();
    const a = Buffer.from(token, "utf8");
    const b = Buffer.from(expected, "utf8");
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}
