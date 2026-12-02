import { api } from "@/lib/api";
import type { Address, Order, PaymentResult } from "@/lib/types";

export function listAddresses() {
  return api<Address[]>("/users/me/addresses");
}

export function createAddress(input: { fullName: string; phone: string; line1: string; district?: string; city: string; isDefault?: boolean }) {
  return api<Address>("/users/me/addresses", { method: "POST", body: JSON.stringify(input) });
}

export function formatAddress(address: Pick<Address, "line1" | "ward" | "district" | "city">) {
  return [address.line1, address.ward, address.district, address.city].filter(Boolean).join(", ");
}

export async function placeOrder(input: {
  idempotencyKey: string;
  shippingName: string;
  shippingPhone: string;
  shippingAddress: string;
  method: "COD" | "VIETQR";
}) {
  const order = await api<Order>("/orders", {
    method: "POST",
    headers: { "Idempotency-Key": input.idempotencyKey },
    body: JSON.stringify({
      shippingName: input.shippingName,
      shippingPhone: input.shippingPhone,
      shippingAddress: input.shippingAddress,
    }),
  });
  const payment = await api<PaymentResult>("/payments", {
    method: "POST",
    body: JSON.stringify({ orderId: order.id, method: input.method }),
  });
  return { order, payment };
}
