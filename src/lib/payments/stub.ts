import type { PaymentFlags } from "@/lib/config";
import type {
  PaymentAuthRequest,
  PaymentAuthResult,
  PaymentMethodDescriptor,
  PaymentMethodId,
  PaymentProvider,
} from "./types";

const BASE_METHODS: { id: PaymentMethodId; badge: string }[] = [
  { id: "cod", badge: "QAR" },
  { id: "card", badge: "VISA · MC" },
  { id: "naps", badge: "NAPS" },
  { id: "apple", badge: "Pay" },
];

export class StubPaymentProvider implements PaymentProvider {
  readonly name = "stub";

  listMethods(flags: PaymentFlags): PaymentMethodDescriptor[] {
    return BASE_METHODS.map((m) => {
      const enabled = this.isMethodSelectable(m.id, flags);
      return {
        id: m.id,
        badge: m.badge,
        enabled,
        comingSoon: !enabled,
      };
    });
  }

  isMethodSelectable(method: PaymentMethodId, flags: PaymentFlags): boolean {
    if (flags.paymentsEnabled) return true;
    if (flags.codEnabled && method === "cod") return true;
    return false;
  }

  async authorize(
    req: PaymentAuthRequest,
    flags: PaymentFlags
  ): Promise<PaymentAuthResult> {
    if (!flags.paymentsEnabled && !flags.codEnabled) {
      return {
        ok: false,
        code: "PAYMENTS_COMING_SOON",
        message: "Online payment is coming soon.",
      };
    }

    if (!this.isMethodSelectable(req.method, flags)) {
      return {
        ok: false,
        code: "PAYMENT_METHOD_DISABLED",
        message: "Selected payment method is not available yet.",
      };
    }

    // Future NAPS / Card / Apple Pay gateway handoff goes here.
    return {
      ok: true,
      method: req.method,
      paid: req.method !== "cod",
      reference: `STUB-${Date.now()}`,
    };
  }
}
