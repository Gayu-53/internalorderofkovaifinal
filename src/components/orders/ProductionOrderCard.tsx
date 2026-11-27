"use client";

import { memo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, ChevronDown, ChevronUp, Image as ImageIcon, Loader2, Truck } from "lucide-react";
import type { Order, ProductionStatus } from "@/lib/types";
import { ProductionStatusBadge, UrgencyBadge } from "@/components/ui/StatusBadge";
import { extractCustomerName } from "@/lib/customerUtils";
import { updateOrderStatusRequest } from "@/lib/api";
import toast from "react-hot-toast";

interface ProductionOrderCardProps {
  order: Order;
  isSelected?: boolean;
  onToggleSelect?: () => void;
  onStatusUpdated?: (updated: Order) => void;
}

export const ProductionOrderCard = memo(function ProductionOrderCard({
  order,
  isSelected = false,
  onToggleSelect,
  onStatusUpdated,
}: ProductionOrderCardProps) {
  const [updating, setUpdating] = useState<ProductionStatus | null>(null);
  const [expanded, setExpanded] = useState(false);

  const isUrgent = order.urgency === "URGENT";
  const customerName = extractCustomerName(order.customer_details);
  const items = order.line_items || [];
  const totalQty = items.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);

  async function handleSetStatus(newStatus: ProductionStatus, e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();

    setUpdating(newStatus);
    try {
      const { order: updated } = await updateOrderStatusRequest(order.id, newStatus);
      const label = newStatus === "READY" ? "Ready 🎉" : newStatus === "DISPATCHED" ? "Dispatched 🚚" : newStatus;
      toast.success(`Order ${order.order_number} marked as ${label}`);
      if (onStatusUpdated) onStatusUpdated(updated);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update status");
    } finally {
      setUpdating(null);
    }
  }

  // Display top 3 products or all if expanded
  const displayItems = expanded ? items : items.slice(0, 3);
  const remainingCount = items.length - 3;

  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border bg-white shadow-xs transition-all hover:shadow-md ${
        isSelected
          ? "border-brand-dark ring-2 ring-brand-dark/20"
          : isUrgent
          ? "border-amber-400 bg-amber-50/15 ring-2 ring-amber-400/30"
          : "border-border hover:border-border-strong"
      }`}
    >
      {/* Top Header with Checkbox & Order Info */}
      <div className="flex items-center justify-between border-b border-border/70 bg-paper/50 px-4 py-3">
        <div className="flex items-center gap-2.5">
          {onToggleSelect && (
            <input
              type="checkbox"
              checked={isSelected}
              onChange={onToggleSelect}
              onClick={(e) => e.stopPropagation()}
              className="h-4 w-4 rounded border-border-strong text-brand focus:ring-brand cursor-pointer"
            />
          )}
          <Link
            href={`/orders/${order.id}`}
            className="font-display text-base font-bold tracking-tight text-ink hover:text-brand-dark hover:underline"
          >
            {order.order_number}
          </Link>
          {isUrgent && <UrgencyBadge urgency="URGENT" />}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-ink-muted">
            {items.length} {items.length === 1 ? "Product" : "Products"} ({totalQty} pcs)
          </span>
          <ProductionStatusBadge status={order.production_status} />
        </div>
      </div>

      {/* Customer Name Tag */}
      <div className="border-b border-border/40 px-4 py-2 text-xs font-medium text-ink-muted">
        Customer: <span className="font-bold text-ink">{customerName}</span>
      </div>

      {/* Products To Make List */}
      <div className="divide-y divide-border/60 p-4">
        {displayItems.map((item, idx) => (
          <div key={idx} className="flex gap-3.5 py-3 first:pt-0 last:pb-0">
            {/* Product Image Thumbnail */}
            {item.image_url ? (
              <a
                href={item.image_url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="group/img relative block shrink-0"
                title="Tap to view full image"
              >
                <img
                  src={item.image_url}
                  alt={item.product_text || "Product image"}
                  className="h-14 w-14 shrink-0 rounded-xl border border-border object-cover shadow-2xs transition-transform group-hover/img:scale-105"
                />
                <span className="absolute inset-0 flex items-center justify-center rounded-xl bg-black/40 text-[10px] font-bold text-white opacity-0 transition-opacity group-hover/img:opacity-100">
                  Zoom
                </span>
              </a>
            ) : (
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-border-strong/60 bg-paper/60 text-ink-faint">
                <ImageIcon className="h-6 w-6" />
              </div>
            )}

            {/* Product Making Details */}
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <p className="truncate text-sm font-bold text-ink">
                  {item.category_text} — {item.product_text}
                </p>
                <span className="shrink-0 rounded-md bg-paper px-2 py-0.5 text-xs font-bold text-ink">
                  Qty: {item.quantity}
                </span>
              </div>

              {/* Specs: Size & Colour */}
              <div className="mt-1 flex flex-wrap gap-1.5 text-[11px]">
                {item.size && (
                  <span className="rounded-md bg-blue-50 px-2 py-0.5 font-medium text-blue-700">
                    Size: {item.size}
                  </span>
                )}
                {item.colour && (
                  <span className="rounded-md bg-purple-50 px-2 py-0.5 font-medium text-purple-700">
                    Colour: {item.colour}
                  </span>
                )}
              </div>

              {/* Customization Details for Workshop */}
              {item.customization_data?.filter((f) => f.value && f.value.trim().length > 0).length > 0 && (
                <div className="mt-2 space-y-0.5 rounded-lg border border-border/60 bg-paper/40 p-2 text-xs">
                  {item.customization_data
                    .filter((f) => f.value && f.value.trim().length > 0)
                    .map((f, fi) => (
                      <p key={fi} className="text-ink">
                        <span className="font-semibold text-ink-muted">{f.label}:</span>{" "}
                        <span className="font-bold text-ink">{f.value}</span>
                      </p>
                    ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Expand / Collapse toggle for orders with many products */}
        {remainingCount > 0 && (
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="mt-2 flex w-full items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-semibold text-ink-muted hover:bg-paper"
          >
            {expanded ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" /> Show less
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" /> + {remainingCount} more products in this order
              </>
            )}
          </button>
        )}
      </div>

      {/* Workshop Action Footer - No "Start Making", Direct Quick Mark Ready & Dispatch */}
      <div className="border-t border-border bg-paper/40 p-3">
        {order.production_status === "PENDING" || order.production_status === "PRODUCTION" ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={updating !== null}
              onClick={(e) => handleSetStatus("READY", e)}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-green-600 px-3.5 py-2.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-green-700 active:scale-98 disabled:opacity-50"
            >
              {updating === "READY" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <CheckCircle2 className="h-3.5 w-3.5" />
              )}
              <span>Mark Ready 🎉</span>
            </button>

            <button
              type="button"
              disabled={updating !== null}
              onClick={(e) => handleSetStatus("DISPATCHED", e)}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2.5 text-xs font-bold text-blue-700 transition-colors hover:bg-blue-100 active:scale-98 disabled:opacity-50"
            >
              {updating === "DISPATCHED" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Truck className="h-3.5 w-3.5" />
              )}
              <span>Dispatch</span>
            </button>
          </div>
        ) : order.production_status === "READY" ? (
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              disabled={updating !== null}
              onClick={(e) => handleSetStatus("DISPATCHED", e)}
              className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-blue-700 active:scale-98 disabled:opacity-50"
            >
              {updating === "DISPATCHED" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Truck className="h-3.5 w-3.5" />
              )}
              <span>Mark Dispatched 🚚</span>
            </button>

            <Link
              href={`/orders/${order.id}/print`}
              className="rounded-xl border border-border bg-white px-3 py-2 text-xs font-semibold text-ink hover:bg-paper"
            >
              Print Slip
            </Link>
          </div>
        ) : (
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span className="font-semibold text-blue-700 flex items-center gap-1">
              <Truck className="h-3.5 w-3.5" /> Dispatched
            </span>
            <Link href={`/orders/${order.id}`} className="font-semibold text-brand-dark hover:underline">
              View Order →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
});
