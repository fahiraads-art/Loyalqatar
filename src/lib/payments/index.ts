import { StubPaymentProvider } from "./stub";
import type { PaymentProvider } from "./types";

export * from "./types";
export { StubPaymentProvider } from "./stub";

const providerInstance: PaymentProvider = new StubPaymentProvider();

export function getPaymentProvider(): PaymentProvider {
  return providerInstance;
}
