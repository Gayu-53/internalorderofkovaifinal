"use client";

import { useEffect, useRef, useState } from "react";
import { OrderCard } from "@/components/orders/OrderCard";
import { StatsGrid } from "@/components/orders/StatsGrid";
import { SearchBar } from "@/components/ui/SearchBar";
import { StatusFilterBar } from "@/components/ui/StatusFilterBar";
import { CategoryFilterBar } from "@/components/ui/CategoryFilterBar";
import { SizeFilterBar } from "@/components/ui/SizeFilterBar";
import { UrgencyToggle } from "@/components/ui/UrgencyToggle";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import {
  fetchDashboardStats,
  fetchOrderCategories,
  fetchOrders,
  fetchSizes,
} from "@/lib/api";
import type { DashboardStats, Order, ProductionStatus, UrgencyLevel } from "@/lib/types";
import { Loader2 } from "lucide-react";

export default function ProductionPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [categories, setCategories] = useState<string[]>([]);
  const [sizes, setSizes] = useState<string[]>([]);

  const [urgency, setUrgency] = useState<UrgencyLevel | "ALL">("URGENT");
  const [status, setStatus] = useState<ProductionStatus | "ALL">("ALL");
  const [category, setCategory] = useState("");
  const [size, setSize] = useState("");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(24);
  const [loading, setLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);

  const requestIdRef = useRef(0);

  // Debounce search input by 250ms
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  // Load initial dropdowns and stats once
  useEffect(() => {
    fetchDashboardStats().then(({ stats }) => setStats(stats)).catch(() => {});
    fetchOrderCategories().then(({ categories }) => setCategories(categories)).catch(() => {});
    fetchSizes().then(({ sizes }) => setSizes(sizes)).catch(() => {});
  }, []);

  // Fetch orders with request sequencing to prevent race conditions
  useEffect(() => {
    const currentRequestId = ++requestIdRef.current;
    setIsFetching(true);

    fetchOrders({
      urgency,
      status,
      category_text: category || undefined,
      size: size || undefined,
      search: debouncedSearch.trim() || undefined,
      page,
      page_size: pageSize,
    })
      .then(({ orders: newOrders, totalCount: newTotal }) => {
        if (currentRequestId === requestIdRef.current) {
          setOrders(newOrders);
          setTotalCount(newTotal);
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
  }, [urgency, status, category, size, debouncedSearch, page, pageSize]);

  const handleUrgencyChange = (newUrgency: UrgencyLevel | "ALL") => {
    setUrgency(newUrgency);
    setPage(1);
  };

  const handleStatusChange = (newStatus: ProductionStatus | "ALL") => {
    setStatus(newStatus);
    setPage(1);
  };

  const handleCategoryChange = (newCat: string) => {
    setCategory(newCat);
    setPage(1);
  };

  const handleSizeChange = (newSize: string) => {
    setSize(newSize);
    setPage(1);
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setPage(1);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 md:px-8 md:py-8">
      <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
        Production Dashboard
      </h1>
      <p className="mb-6 text-sm text-ink-muted">
        Everything that needs to be made, urgent orders first.
      </p>

      {stats && <StatsGrid stats={stats} />}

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
        {categories.length > 0 && (
          <CategoryFilterBar categories={categories} value={category} onChange={handleCategoryChange} />
        )}
        {sizes.length > 0 && <SizeFilterBar sizes={sizes} value={size} onChange={handleSizeChange} />}
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-ink-faint" />
        </div>
      ) : orders.length === 0 ? (
        <EmptyState message={urgency === "URGENT" ? "No urgent orders 🎉" : "No orders found."} />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {orders.map((order) => (
              <OrderCard key={order.id} order={order} />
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
    </div>
  );
}
