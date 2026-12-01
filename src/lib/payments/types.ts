import type { PaymentFlags } from "@/lib/config";

export type PaymentMethodId = "cod" | "card" | "naps" | "apple";

export interface PaymentMethodDescriptor {
  id: PaymentMethodId;
  badge: string;
  enabled: boolean;
  comingSoon: boolean;
}

export interface PaymentAuthRequest {
  method: PaymentMethodId;
  amountQar: number;
  orderIds: string[];
  customerName: string;
}

export type PaymentAuthResult =
  | {
      ok: true;
      method: PaymentMethodId;
      paid: boolean;
      reference: string;
    }
  | {
      ok: false;
      code: "PAYMENTS_COMING_SOON" | "PAYMENT_METHOD_DISABLED" | "PAYMENT_FAILED";
      message: string;
    };

export interface PaymentProvider {
  readonly name: string;
  listMethods(flags: PaymentFlags): PaymentMethodDescriptor[];
  isMethodSelectable(method: PaymentMethodId, flags: PaymentFlags): boolean;
  authorize(req: PaymentAuthRequest, flags: PaymentFlags): Promise<PaymentAuthResult>;
}
