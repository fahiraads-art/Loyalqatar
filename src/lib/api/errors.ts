import { NextResponse } from "next/server";
import type { ZodError } from "zod";

export interface ApiErrorPayload {
  error: {
    code: string;
    message: string;
    fields?: Record<string, string>;
  };
}

export function apiError(
  status: number,
  code: string,
  message: string,
  fields?: Record<string, string>
) {
  const payload: ApiErrorPayload = {
    error: {
      code,
      message,
      ...(fields && Object.keys(fields).length > 0 ? { fields } : {}),
    },
  };
  return NextResponse.json(payload, { status });
}

export function zodToFieldErrors(err: ZodError): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of err.issues) {
    const key = issue.path.length > 0 ? String(issue.path[0]) : "_form";
    if (!fields[key]) {
      fields[key] = issue.message;
    }
  }
  return fields;
}

export function handleUnexpectedApiError(context: string, err: unknown) {
  console.error(`[API:${context}]`, err);
  return apiError(
    500,
    "INTERNAL_ERROR",
    "An unexpected server error occurred. Please try again."
  );
}
