import { NextRequest, NextResponse } from "next/server";
import {
  createDeskSessionToken,
  DESK_COOKIE_NAME,
  isDeskAuthenticated,
  verifyAdminPassword,
} from "@/lib/auth/deskAuth";
import { apiError, handleUnexpectedApiError, zodToFieldErrors } from "@/lib/api/errors";
import { deskAuthSchema } from "@/lib/validation/schemas";

export async function GET() {
  try {
    const authenticated = await isDeskAuthenticated();
    return NextResponse.json({ authenticated });
  } catch (err) {
    return handleUnexpectedApiError("GET /api/desk/auth", err);
  }
}

export async function POST(req: NextRequest) {
  try {
    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return apiError(400, "INVALID_JSON", "Request body must be valid JSON.");
    }

    const parsed = deskAuthSchema.safeParse(rawBody);
    if (!parsed.success) {
      return apiError(
        400,
        "VALIDATION_ERROR",
        "Enter the staff password.",
        zodToFieldErrors(parsed.error)
      );
    }

    if (!verifyAdminPassword(parsed.data.password)) {
      return apiError(401, "INVALID_PASSWORD", "Incorrect staff password.");
    }

    const res = NextResponse.json({ authenticated: true });
    res.cookies.set(DESK_COOKIE_NAME, createDeskSessionToken(), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 12,
      secure: process.env.NODE_ENV === "production",
    });
    return res;
  } catch (err) {
    return handleUnexpectedApiError("POST /api/desk/auth", err);
  }
}

export async function DELETE() {
  const res = NextResponse.json({ authenticated: false });
  res.cookies.delete(DESK_COOKIE_NAME);
  return res;
}
