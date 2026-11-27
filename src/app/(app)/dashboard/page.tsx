"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { OrderCard } from "@/components/orders/OrderCard";
import { BatchActionBar } from "@/components/orders/BatchActionBar";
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
import { Loader2, Users } from "lucide-react";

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

  const loadOrders = useCallback(() => {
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
        if (currentRequestId === requestIdRef.current) {
          setOrders(newOrders);
          setTotalCount(newTotal);

          // Clean up selections that no longer exist
          setSelectedOrders((current) =>
            current.filter((id) => newOrders.some((order) => order.id === id))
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

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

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

  const handleBatchSuccess = () => {
    loadOrders();
    fetchDashboardStats()
      .then(({ stats }) => setStats(stats))
      .catch(() => {});
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 md:px-8 md:py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
            Dashboard
          </h1>
          <p className="mt-0.5 text-sm text-ink-muted">
            All orders at a glance. Select orders for batch status updates or printing.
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
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-white p-3.5 shadow-2xs">
          <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-ink">
            <input
              type="checkbox"
              checked={allOrdersSelected}
              onChange={toggleSelectAll}
              className="h-4 w-4 rounded border-border-strong text-brand focus:ring-brand cursor-pointer"
            />
            <span>
              {allOrdersSelected ? "Deselect All On Page" : "Select All On Page"}
            </span>
          </label>

          <span className="text-xs font-medium text-ink-muted">
            {selectedOrders.length} of {orders.length} selected
          </span>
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
                  <OrderCard
                    key={order.id}
                    order={order}
                    isSelected={isSelected}
                    onToggleSelect={() => toggleOrderSelection(order.id)}
                  />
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

      {/* Floating Batch Action Bar for Dashboard */}
      <BatchActionBar
        selectedIds={selectedOrders}
        onClearSelection={() => setSelectedOrders([])}
        onSuccess={handleBatchSuccess}
        showPrintAddresses={true}
      />
    </div>
  );
}
