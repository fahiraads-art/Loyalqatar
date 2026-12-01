export interface PaymentFlags {
  paymentsEnabled: boolean;
  codEnabled: boolean;
}

export function getPaymentFlags(): PaymentFlags {
  const paymentsEnabled =
    process.env.PAYMENTS_ENABLED === "true" ||
    process.env.NEXT_PUBLIC_PAYMENTS_ENABLED === "true";
  const codEnabled =
    process.env.COD_ENABLED === "true" ||
    process.env.NEXT_PUBLIC_COD_ENABLED === "true";

  return {
    paymentsEnabled,
    codEnabled,
  };
}

export function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || "loyal-admin-2026";
}
