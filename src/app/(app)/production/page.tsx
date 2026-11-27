"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ProductionOrderCard } from "@/components/orders/ProductionOrderCard";
import { BatchActionBar } from "@/components/orders/BatchActionBar";
import { StatsGrid } from "@/components/orders/StatsGrid";
import { SearchBar } from "@/components/ui/SearchBar";
import { StatusFilterBar } from "@/components/ui/StatusFilterBar";
import { UrgencyToggle } from "@/components/ui/UrgencyToggle";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import {
  fetchDashboardStats,
  fetchOrders,
} from "@/lib/api";
import type { DashboardStats, Order, ProductionStatus, UrgencyLevel } from "@/lib/types";
import { Loader2, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";

// Simple web audio chime for incoming order alert
function playIncomingOrderChime() {
  try {
    const audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
    osc.frequency.setValueAtTime(880, audioCtx.currentTime + 0.12); // A5

    gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.5);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + 0.5);
  } catch {
    // Audio autoplay might be blocked before first user click
  }
}

export default function ProductionPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [stats, setStats] = useState<DashboardStats | null>(null);

  const [urgency, setUrgency] = useState<UrgencyLevel | "ALL">("ALL");
  const [status, setStatus] = useState<ProductionStatus | "ALL">("ALL");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(24);
  const [loading, setLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);

  const [selectedOrders, setSelectedOrders] = useState<string[]>([]);
  const selectedSet = useMemo(() => new Set(selectedOrders), [selectedOrders]);

  const requestIdRef = useRef(0);
  const previousOrderIdsRef = useRef<Set<string>>(new Set());
  const initialLoadDoneRef = useRef(false);

  // Debounce search input by 250ms
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  // Load initial stats once
  useEffect(() => {
    fetchDashboardStats().then(({ stats }) => setStats(stats)).catch(() => {});
  }, []);

  const loadOrders = useCallback(
    (isBackgroundPoll = false) => {
      const currentRequestId = ++requestIdRef.current;
      if (!isBackgroundPoll) setIsFetching(true);

      fetchOrders({
        urgency,
        status,
        search: debouncedSearch.trim() || undefined,
        page,
        page_size: pageSize,
      })
        .then(({ orders: newOrders, totalCount: newTotal }) => {
          if (currentRequestId === requestIdRef.current) {
            // Check for new incoming orders during background polling
            if (initialLoadDoneRef.current && isBackgroundPoll) {
              const knownIds = previousOrderIdsRef.current;
              const newlyArrived = newOrders.filter((o) => !knownIds.has(o.id));

              if (newlyArrived.length > 0) {
                playIncomingOrderChime();
                const firstNew = newlyArrived[0];
                toast.success(
                  `🔔 New Order Incoming: #${firstNew.order_number} ${firstNew.urgency === "URGENT" ? "[URGENT]" : ""}`,
                  { duration: 6000 }
                );
              }
            }

            // Update known IDs
            previousOrderIdsRef.current = new Set(newOrders.map((o) => o.id));
            initialLoadDoneRef.current = true;

            setOrders(newOrders);
            setTotalCount(newTotal);

            // Clean up selections that no longer exist
            setSelectedOrders((current) =>
              current.filter((id) => newOrders.some((o) => o.id === id))
            );
          }
        })
        .catch(() => {
          if (currentRequestId === requestIdRef.current && !isBackgroundPoll) {
            setOrders([]);
            setTotalCount(0);
          }
        })
        .finally(() => {
          if (currentRequestId === requestIdRef.current) {
            setLoading(false);
            if (!isBackgroundPoll) setIsFetching(false);
          }
        });
    },
    [urgency, status, debouncedSearch, page, pageSize]
  );

  // Fetch when filters or search change
  useEffect(() => {
    loadOrders(false);
  }, [loadOrders]);

  // Live auto-refresh polling every 20 seconds for production floor
  useEffect(() => {
    const pollInterval = setInterval(() => {
      loadOrders(true);
      fetchDashboardStats().then(({ stats }) => setStats(stats)).catch(() => {});
    }, 20000);

    return () => clearInterval(pollInterval);
  }, [loadOrders]);

  const handleUrgencyChange = (newUrgency: UrgencyLevel | "ALL") => {
    setUrgency(newUrgency);
    setPage(1);
  };

  const handleStatusChange = (newStatus: ProductionStatus | "ALL") => {
    setStatus(newStatus);
    setPage(1);
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setPage(1);
  };

  const toggleOrderSelection = (orderId: string) => {
    setSelectedOrders((current) =>
      current.includes(orderId) ? current.filter((id) => id !== orderId) : [...current, orderId]
    );
  };

  const allOrdersSelected =
    orders.length > 0 && orders.every((order) => selectedSet.has(order.id));

  const toggleSelectAll = () => {
    if (allOrdersSelected) {
      setSelectedOrders([]);
    } else {
      setSelectedOrders(orders.map((order) => order.id));
    }
  };

  const handleStatusUpdated = (updatedOrder: Order) => {
    setOrders((current) =>
      current.map((o) => (o.id === updatedOrder.id ? updatedOrder : o))
    );
    fetchDashboardStats().then(({ stats }) => setStats(stats)).catch(() => {});
  };

  const handleBatchSuccess = () => {
    loadOrders(false);
    fetchDashboardStats().then(({ stats }) => setStats(stats)).catch(() => {});
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 md:px-8 md:py-8">
      {/* Header with Live Status & Manual Refresh */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
              Workshop Production Desk
            </h1>
            <span className="flex items-center gap-1.5 rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-bold text-green-800">
              <span className="h-2 w-2 animate-pulse rounded-full bg-green-600" />
              Live Auto-Sync
            </span>
          </div>
          <p className="mt-1 text-sm text-ink-muted">
            Workshop job queue with product specs, photos, and batch status actions.
          </p>
        </div>

        <button
          type="button"
          onClick={() => loadOrders(false)}
          className="flex items-center gap-2 rounded-xl border border-border bg-white px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-paper"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`} />
          Refresh Queue
        </button>
      </div>

      {/* Stats */}
      {stats && (
        <div className="mt-5">
          <StatsGrid stats={stats} />
        </div>
      )}

      {/* Filter Controls (No SizeFilterBar) */}
      <div className="my-5 space-y-3">
        <UrgencyToggle value={urgency} onChange={handleUrgencyChange} urgentCount={stats?.urgent} />

        <div className="relative">
          <SearchBar value={search} onChange={setSearch} />
          {isFetching && !loading && (
            <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
              <Loader2 className="h-4 w-4 animate-spin text-ink-muted" />
            </div>
          )}
        </div>

        <StatusFilterBar value={status} onChange={handleStatusChange} />
      </div>

      {/* Select All On Page Row */}
      {!loading && orders.length > 0 && (
        <div className="mb-4 flex items-center justify-between rounded-xl border border-border bg-white p-3.5 shadow-2xs">
          <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-ink">
            <input
              type="checkbox"
              checked={allOrdersSelected}
              onChange={toggleSelectAll}
              className="h-4 w-4 rounded border-border-strong text-brand focus:ring-brand cursor-pointer"
            />
            <span>{allOrdersSelected ? "Deselect All On Page" : "Select All On Page"}</span>
          </label>

          <span className="text-xs text-ink-muted font-medium">
            {selectedOrders.length} of {orders.length} selected
          </span>
        </div>
      )}

      {/* Workshop Queue Cards */}
      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-ink-faint" />
        </div>
      ) : orders.length === 0 ? (
        <EmptyState message={urgency === "URGENT" ? "No urgent orders 🎉" : "No orders in this queue."} />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {orders.map((order) => (
              <ProductionOrderCard
                key={order.id}
                order={order}
                isSelected={selectedSet.has(order.id)}
                onToggleSelect={() => toggleOrderSelection(order.id)}
                onStatusUpdated={handleStatusUpdated}
              />
            ))}
          </div>

          <Pagination
            page={page}
            pageSize={pageSize}
            totalCount={totalCount}
            onPageChange={setPage}
            onPageSizeChange={handlePageSizeChange}
          />
        </>
      )}

      {/* Sleek Batch Action Bar */}
      <BatchActionBar
        selectedIds={selectedOrders}
        onClearSelection={() => setSelectedOrders([])}
        onSuccess={handleBatchSuccess}
        showPrintAddresses={true}
      />
    </div>
  );
}
