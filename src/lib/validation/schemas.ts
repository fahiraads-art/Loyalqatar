import { z } from "zod";
import { isDeliverySlotExpired } from "@/lib/slots";

export const qatarPhoneRegex = /^[3-7]\d{7}$/;

export const paymentMethodSchema = z.enum(["cod", "card", "naps", "apple"]);

export const checkoutFormSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, { message: "errNameMin" })
    .max(100, { message: "errNameMin" }),
  phone: z
    .string()
    .transform((v) => v.replace(/\s+/g, ""))
    .refine((v) => qatarPhoneRegex.test(v), {
      message: "errPhoneInvalid",
    }),
  zoneId: z.string().trim().min(1, { message: "errZoneRequired" }),
  deliverySlot: z
    .string()
    .trim()
    .min(1, { message: "errSlotPassed" })
    .refine((val) => !isDeliverySlotExpired(val), {
      message: "errSlotPassed",
    }),
  address: z
    .string()
    .trim()
    .min(4, { message: "errAddrMin" })
    .max(240, { message: "errAddrMin" }),
  notes: z.string().trim().max(300).optional().default(""),
  paymentMethod: paymentMethodSchema.optional(),
});

export type CheckoutFormInput = z.input<typeof checkoutFormSchema>;
export type CheckoutFormValidated = z.output<typeof checkoutFormSchema>;

export const createOrderItemSchema = z.object({
  productId: z.string().trim().min(1),
  quantity: z.number().int().min(1).max(99),
});

export const createOrdersPayloadSchema = checkoutFormSchema.extend({
  items: z.array(createOrderItemSchema).min(1),
  promoCode: z.string().trim().max(32).optional().default(""),
  expectedFreeOver: z.number().nonnegative().optional(),
  expectedSvcFee: z.number().nonnegative().optional(),
  expectedZoneFee: z.number().nonnegative().optional(),
});

export const patchOrderSchema = z
  .object({
    action: z.enum(["advance", "assignDriver"]).optional(),
    driverId: z.string().trim().nullable().optional(),
  })
  .refine((data) => data.action !== undefined || data.driverId !== undefined, {
    message: "Missing order update action.",
  });

export const patchDriverSchema = z.object({
  driverId: z.string().trim().min(1),
  offline: z.boolean(),
});

export const patchZonesOrSettingsSchema = z
  .object({
    zoneId: z.string().trim().min(1).optional(),
    fee: z.number().finite().min(0).max(500).optional(),
    eta: z.number().int().min(1).max(300).optional(),
    freeOver: z.number().finite().min(0).max(5000).optional(),
    svcFee: z.number().finite().min(0).max(200).optional(),
    demoMode: z.boolean().optional(),
  })
  .refine(
    (d) =>
      (d.zoneId !== undefined && (d.fee !== undefined || d.eta !== undefined)) ||
      d.freeOver !== undefined ||
      d.svcFee !== undefined ||
      d.demoMode !== undefined,
    { message: "No valid settings update provided." }
  );

export const deskAuthSchema = z.object({
  password: z.string().min(1, { message: "staffPassEmpty" }),
});
