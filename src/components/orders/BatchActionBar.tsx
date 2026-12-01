"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Printer, Truck, X } from "lucide-react";
import { batchUpdateOrderStatusRequest } from "@/lib/api";
import type { ProductionStatus } from "@/lib/types";
import toast from "react-hot-toast";

interface BatchActionBarProps {
  selectedIds: string[];
  onClearSelection: () => void;
  onSuccess: () => void;
  showPrintAddresses?: boolean;
}

export function BatchActionBar({
  selectedIds,
  onClearSelection,
  onSuccess,
  showPrintAddresses = true,
}: BatchActionBarProps) {
  const [updatingStatus, setUpdatingStatus] = useState<ProductionStatus | null>(null);

  if (selectedIds.length === 0) return null;

  async function handleBatchStatus(status: ProductionStatus) {
    if (selectedIds.length === 0) return;
    setUpdatingStatus(status);

    try {
      const res = await batchUpdateOrderStatusRequest(selectedIds, status);
      const label =
        status === "READY"
          ? "Ready 🎉"
          : status === "DISPATCHED"
          ? "Dispatched 🚚 (images cleared)"
          : status === "PRODUCTION"
          ? "In Production"
          : "Pending";
      toast.success(`Marked ${res.count || selectedIds.length} orders as ${label}`);
      onClearSelection();
      onSuccess();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update selected orders");
    } finally {
      setUpdatingStatus(null);
    }
  }

  function handlePrintAddresses() {
    if (selectedIds.length === 0) return;
    const ids = selectedIds.join(",");
    window.open(`/orders/print-addresses?ids=${encodeURIComponent(ids)}`, "_blank");
  }

  return (
    <div className="fixed bottom-6 left-1/2 z-40 -translate-x-1/2 transition-all">
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-ink/10 bg-white/95 px-4 py-3 shadow-xl backdrop-blur-md ring-1 ring-black/5 sm:gap-3">
        {/* Selection Count Pill */}
        <div className="flex items-center gap-1.5 rounded-xl bg-ink px-3 py-1.5 text-xs font-bold text-white">
          <span className="flex h-2 w-2 rounded-full bg-brand" />
          <span>{selectedIds.length} Selected</span>
        </div>

        {/* Mark Ready Button */}
        <button
          type="button"
          disabled={updatingStatus !== null}
          onClick={() => handleBatchStatus("READY")}
          className="flex items-center gap-1.5 rounded-xl bg-green-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition-transform hover:scale-102 hover:bg-green-700 active:scale-98 disabled:opacity-50"
        >
          {updatingStatus === "READY" ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <CheckCircle2 className="h-3.5 w-3.5" />
          )}
          <span>Mark Ready</span>
        </button>

        {/* Mark Dispatched Button */}
        <button
          type="button"
          disabled={updatingStatus !== null}
          onClick={() => handleBatchStatus("DISPATCHED")}
          className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition-transform hover:scale-102 hover:bg-blue-700 active:scale-98 disabled:opacity-50"
        >
          {updatingStatus === "DISPATCHED" ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Truck className="h-3.5 w-3.5" />
          )}
          <span>Mark Dispatched</span>
        </button>

        {/* Print Addresses Button (if enabled) */}
        {showPrintAddresses && (
          <button
            type="button"
            disabled={updatingStatus !== null}
            onClick={handlePrintAddresses}
            className="flex items-center gap-1.5 rounded-xl border border-border bg-paper px-3 py-2 text-xs font-bold text-ink transition-colors hover:bg-paper-raised disabled:opacity-50"
          >
            <Printer className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Print Addresses</span>
          </button>
        )}

        {/* Clear Selection */}
        <button
          type="button"
          onClick={onClearSelection}
          title="Clear Selection"
          className="flex h-8 w-8 items-center justify-center rounded-xl text-ink-muted transition-colors hover:bg-paper hover:text-ink"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
