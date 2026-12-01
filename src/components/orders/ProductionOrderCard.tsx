"use client";

import { memo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, FileText, Image as ImageIcon, Loader2, Truck } from "lucide-react";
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

  const isUrgent = order.urgency === "URGENT";
  const customerName = extractCustomerName(order.customer_details);
  const items = order.line_items || [];
  const totalQty = items.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);

  // Separate unlinked general files from files already attached to a specific product
  const linkedPaths = new Set(items.map((it) => it.image_path).filter(Boolean));
  const unlinkedFiles = (order.files ?? []).filter(
    (f) => f.url && !linkedPaths.has(f.storage_path)
  );

  async function handleSetStatus(newStatus: ProductionStatus, e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();

    setUpdating(newStatus);
    try {
      const { order: updated } = await updateOrderStatusRequest(order.id, newStatus);
      const label =
        newStatus === "READY"
          ? "Ready 🎉"
          : newStatus === "DISPATCHED"
          ? "Dispatched 🚚 (images cleared)"
          : newStatus;
      toast.success(`Order ${order.order_number} marked as ${label}`);
      if (onStatusUpdated) onStatusUpdated(updated);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update status");
    } finally {
      setUpdating(null);
    }
  }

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
              className="h-4 w-4 cursor-pointer rounded border-border-strong text-brand focus:ring-brand"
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

      {/* ALL Products To Make List (Never Collapsed) */}
      <div className="divide-y divide-border/60 p-4">
        {items.map((item, idx) => (
          <div key={idx} className="flex gap-3.5 py-3.5 first:pt-0 last:pb-0">
            {/* Product Image Thumbnail */}
            {item.image_url ? (
              <a
                href={item.image_url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="group/img relative block shrink-0 self-start"
                title="Tap to view full image"
              >
                <img
                  src={item.image_url}
                  alt={item.product_text || `Product ${idx + 1}`}
                  className="h-20 w-20 shrink-0 rounded-xl border border-border object-cover shadow-2xs transition-transform group-hover/img:scale-105"
                />
                <span className="absolute inset-0 flex items-center justify-center rounded-xl bg-black/40 text-[10px] font-bold text-white opacity-0 transition-opacity group-hover/img:opacity-100">
                  Zoom
                </span>
              </a>
            ) : (
              <div className="flex h-20 w-20 shrink-0 flex-col items-center justify-center self-start rounded-xl border border-border-strong/60 bg-paper/60 text-ink-faint">
                <ImageIcon className="h-6 w-6" />
                <span className="mt-0.5 text-[9px] font-medium">No Photo</span>
              </div>
            )}

            {/* Full Product Making Details */}
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                    Product {idx + 1} · {item.category_text}
                  </span>
                  <p className="text-sm font-bold text-ink break-words">
                    {item.product_text}
                  </p>
                </div>
                <span className="shrink-0 rounded-md bg-paper px-2 py-0.5 text-xs font-bold text-ink">
                  Qty: {item.quantity}
                </span>
              </div>

              {/* Specs: Size & Colour */}
              <div className="mt-1.5 flex flex-wrap gap-1.5 text-[11px]">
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
                      <p key={fi} className="text-ink break-words">
                        <span className="font-semibold text-ink-muted">{f.label}:</span>{" "}
                        <span className="font-bold text-ink">{f.value}</span>
                      </p>
                    ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Any extra general files not assigned to a specific product */}
        {unlinkedFiles.length > 0 && (
          <div className="pt-3 mt-3 border-t border-border/60">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-ink-muted">
              Additional Reference Files ({unlinkedFiles.length})
            </p>
            <div className="flex flex-wrap gap-2">
              {unlinkedFiles.map((f) =>
                f.content_type?.startsWith("image/") && f.url ? (
                  <a
                    key={f.id}
                    href={f.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="block"
                    title={f.original_filename || "Additional image"}
                  >
                    <img
                      src={f.url}
                      alt={f.original_filename || "Attachment"}
                      className="h-12 w-12 rounded-lg border border-border object-cover hover:scale-105 transition-transform"
                    />
                  </a>
                ) : f.url ? (
                  <a
                    key={f.id}
                    href={f.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="flex items-center gap-1 rounded-lg border border-border bg-paper px-2 py-1 text-[11px] font-medium text-ink hover:bg-paper-raised"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span className="max-w-[110px] truncate">{f.original_filename || "File"}</span>
                  </a>
                ) : null
              )}
            </div>
          </div>
        )}
      </div>

      {/* Workshop Action Footer - Direct Quick Mark Ready & Dispatch */}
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
            <span className="flex items-center gap-1 font-semibold text-blue-700">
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
