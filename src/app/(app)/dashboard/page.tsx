"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { OrderCard } from "@/components/orders/OrderCard";
import { StatsGrid } from "@/components/orders/StatsGrid";
import { SearchBar } from "@/components/ui/SearchBar";
import { StatusFilterBar } from "@/components/ui/StatusFilterBar";
import { UrgencyToggle } from "@/components/ui/UrgencyToggle";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { fetchDashboardStats, fetchOrders } from "@/lib/api";
import type {
  DashboardStats,
  Order,
  ProductionStatus,
  UrgencyLevel,
} from "@/lib/types";
import { Loader2, Printer, Users } from "lucide-react";

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState<ProductionStatus | "ALL">("ALL");
  const [urgency, setUrgency] = useState<UrgencyLevel | "ALL">("ALL");

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(24);

  const [selectedOrders, setSelectedOrders] = useState<string[]>([]);
  const selectedSet = useMemo(() => new Set(selectedOrders), [selectedOrders]);

  const requestIdRef = useRef(0);

  // Debounce search input by 250ms for instant typing feel
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  // Load stats once on mount
  useEffect(() => {
    fetchDashboardStats()
      .then(({ stats }) => setStats(stats))
      .catch(() => {});
  }, []);

  // Fetch orders whenever filters, pagination, or debounced search changes
  useEffect(() => {
    const currentRequestId = ++requestIdRef.current;
    setIsFetching(true);

    fetchOrders({
      status,
      urgency,
      search: debouncedSearch.trim() || undefined,
      page,
      page_size: pageSize,
    })
      .then(({ orders: newOrders, totalCount: newTotal }) => {
        // Discard stale responses if user typed or changed filters rapidly
        if (currentRequestId === requestIdRef.current) {
          setOrders(newOrders);
          setTotalCount(newTotal);

          // Remove selections for orders that are no longer present
          setSelectedOrders((current) =>
            current.filter((id) =>
              newOrders.some((order) => order.id === id)
            )
          );
        }
      })
      .catch(() => {
        if (currentRequestId === requestIdRef.current) {
          setOrders([]);
          setTotalCount(0);
        }
      })
      .finally(() => {
        if (currentRequestId === requestIdRef.current) {
          setLoading(false);
          setIsFetching(false);
        }
      });
  }, [status, urgency, debouncedSearch, page, pageSize]);

  // Handlers for filters that reset page to 1
  const handleStatusChange = (newStatus: ProductionStatus | "ALL") => {
    setStatus(newStatus);
    setPage(1);
  };

  const handleUrgencyChange = (newUrgency: UrgencyLevel | "ALL") => {
    setUrgency(newUrgency);
    setPage(1);
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setPage(1);
  };

  const toggleOrderSelection = (orderId: string) => {
    setSelectedOrders((current) =>
      current.includes(orderId)
        ? current.filter((id) => id !== orderId)
        : [...current, orderId]
    );
  };

  const allOrdersSelected =
    orders.length > 0 &&
    orders.every((order) => selectedSet.has(order.id));

  const toggleSelectAll = () => {
    if (allOrdersSelected) {
      setSelectedOrders([]);
    } else {
      setSelectedOrders(orders.map((order) => order.id));
    }
  };

  const printSelectedAddresses = () => {
    if (selectedOrders.length === 0) return;

    const ids = selectedOrders.join(",");
    window.open(
      `/orders/print-addresses?ids=${encodeURIComponent(ids)}`,
      "_blank"
    );
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 md:px-8 md:py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
            Dashboard
          </h1>
          <p className="mt-0.5 text-sm text-ink-muted">
            All orders at a glance.
          </p>
        </div>

        {/* Customer History shortcut */}
        <Link
          href="/customers"
          className="flex items-center gap-2 rounded-xl border border-border bg-white px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-brand hover:text-ink"
        >
          <Users className="h-4 w-4" />
          Customer History
        </Link>
      </div>

      <div className="mt-5">
        {stats && <StatsGrid stats={stats} />}
      </div>

      <div className="mt-6 space-y-3">
        <div className="relative">
          <SearchBar value={search} onChange={setSearch} />
          {isFetching && !loading && (
            <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
              <Loader2 className="h-4 w-4 animate-spin text-ink-muted" />
            </div>
          )}
        </div>

        <UrgencyToggle
          value={urgency}
          onChange={handleUrgencyChange}
          urgentCount={stats?.urgent}
        />

        <StatusFilterBar value={status} onChange={handleStatusChange} />
      </div>

      {!loading && orders.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-white p-4">
          <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-ink">
            <input
              type="checkbox"
              checked={allOrdersSelected}
              onChange={toggleSelectAll}
              className="h-4 w-4 rounded border-border-strong text-brand focus:ring-brand"
            />
            <span>
              {allOrdersSelected ? "Deselect All" : "Select All On Page"}
            </span>
          </label>

          <button
            type="button"
            onClick={printSelectedAddresses}
            disabled={selectedOrders.length === 0}
            className="flex items-center gap-2 rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-brand-dark hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Printer className="h-4 w-4" />
            {selectedOrders.length > 0
              ? `Print Addresses (${selectedOrders.length})`
              : "Print Addresses"}
          </button>
        </div>
      )}

      <div className="mt-6">
        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin text-ink-faint" />
          </div>
        ) : orders.length === 0 ? (
          <EmptyState message="No orders found." />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {orders.map((order) => {
                const isSelected = selectedSet.has(order.id);
                return (
                  <div key={order.id} className="relative">
                    <label
                      className="absolute left-3 top-3 z-10 flex cursor-pointer items-center gap-2 rounded-lg bg-white/95 px-2 py-1.5 shadow-sm backdrop-blur-xs"
                      onClick={(event) => event.stopPropagation()}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleOrderSelection(order.id)}
                        className="h-4 w-4 rounded border-border-strong text-brand focus:ring-brand"
                      />
                      <span className="text-xs font-medium text-ink">
                        Select
                      </span>
                    </label>

                    <OrderCard order={order} />
                  </div>
                );
              })}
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
      </div>
    </div>
  );
}
