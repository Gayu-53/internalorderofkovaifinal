import { memo } from "react";
import Link from "next/link";
import type { Order } from "@/lib/types";
import {
  ProductionStatusBadge,
  PaymentStatusBadge,
  UrgencyBadge,
} from "@/components/ui/StatusBadge";
import {
  extractCustomerCity,
  extractCustomerName,
  extractCustomerPhone,
} from "@/lib/customerUtils";
import { MapPin, Phone, ShoppingBag } from "lucide-react";

function formatCurrency(amount: number | null): string {
  if (amount === null) return "—";
  return `₹${amount.toLocaleString("en-IN")}`;
}

export const OrderCard = memo(function OrderCard({
  order,
  isSelected,
  onToggleSelect,
}: {
  order: Order;
  isSelected?: boolean;
  onToggleSelect?: () => void;
}) {
  const isUrgent = order.urgency === "URGENT";
  const customerName = extractCustomerName(order.customer_details);
  const customerPhone = extractCustomerPhone(order.customer_details);
  const customerCity = extractCustomerCity(order.customer_details);

  const items = order.line_items || [];
  const totalQty = items.reduce(
    (sum, item) => sum + (Number(item.quantity) || 1),
    0
  );

  // Collect images from products
  const productImages = items
    .map((item) => item.image_url)
    .filter((url): url is string => Boolean(url));

  return (
    <Link
      href={`/orders/${order.id}`}
      className={`group flex flex-col justify-between rounded-2xl border bg-white p-4 shadow-2xs transition-all hover:-translate-y-0.5 hover:shadow-md ${
        isSelected
          ? "border-brand-dark bg-brand/5 ring-2 ring-brand-dark/20"
          : isUrgent
            ? "border-amber-400/80 bg-amber-50/10 ring-1 ring-amber-400/30"
            : "border-border hover:border-brand-dark/40"
      }`}
    >
      {/* Top Header: Checkbox + Order Number & Badges */}
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            {onToggleSelect && (
              <input
                type="checkbox"
                checked={isSelected}
                onClick={(e) => e.stopPropagation()}
                onChange={onToggleSelect}
                className="h-4 w-4 cursor-pointer rounded border-border-strong text-brand focus:ring-brand"
              />
            )}
            <span className="font-display text-base font-bold tracking-tight text-ink group-hover:text-brand-dark">
              {order.order_number}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {isUrgent && <UrgencyBadge urgency="URGENT" />}
            <ProductionStatusBadge status={order.production_status} />
          </div>
        </div>

        {/* Customer Information (Clean & Highlighted) */}
        <div className="mt-3">
          <p className="line-clamp-1 text-base font-bold text-ink">
            {customerName}
          </p>

          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted">
            {customerPhone && (
              <span className="flex items-center gap-1 font-medium text-ink">
                <Phone className="h-3 w-3 text-ink-muted" />
                {customerPhone}
              </span>
            )}
            {customerCity && (
              <span className="flex items-center gap-1 truncate text-ink-muted">
                <MapPin className="h-3 w-3 text-ink-muted" />
                {customerCity}
              </span>
            )}
          </div>
        </div>

        {/* Products Summary Box (Compact & Elegant) */}
        <div className="mt-3.5 rounded-xl border border-border/70 bg-paper/50 p-2.5">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-ink">
              <ShoppingBag className="h-3.5 w-3.5 text-brand-dark" />
              {items.length} {items.length === 1 ? "Product" : "Products"} ({totalQty} pcs)
            </span>

            {/* If product has images, show thumbnails */}
            {productImages.length > 0 && (
              <div className="flex -space-x-1.5 overflow-hidden">
                {productImages.slice(0, 3).map((img, i) => (
                  <img
                    key={i}
                    src={img}
                    alt="Preview"
                    className="inline-block h-6 w-6 rounded-md border border-white object-cover shadow-2xs"
                  />
                ))}
                {productImages.length > 3 && (
                  <span className="flex h-6 items-center justify-center rounded-md bg-paper-dark px-1.5 text-[10px] font-bold text-ink-muted">
                    +{productImages.length - 3}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Clean product titles preview */}
          <p className="mt-1.5 line-clamp-1 text-xs text-ink-muted">
            {items
              .slice(0, 2)
              .map((it) => it.product_text || it.category_text)
              .filter(Boolean)
              .join(", ")}
            {items.length > 2 && ` + ${items.length - 2} more`}
          </p>
        </div>
      </div>

      {/* Footer: Amount & Payment Status */}
      <div className="mt-4 flex items-center justify-between border-t border-border/70 pt-3">
        <span className="font-display text-base font-bold text-ink">
          {formatCurrency(order.total_amount)}
        </span>

        <PaymentStatusBadge status={order.payment_status} />
      </div>
    </Link>
  );
});
