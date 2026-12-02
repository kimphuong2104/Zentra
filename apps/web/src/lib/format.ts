export function formatVnd(value: number) {
  const sign = value < 0 ? "-" : "";
  return sign + new Intl.NumberFormat("vi-VN").format(Math.abs(value)) + "₫";
}
