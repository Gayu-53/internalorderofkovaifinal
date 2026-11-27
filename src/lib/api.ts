import type {
  DashboardStats,
  DispatchDetails,
  Order,
  OrderFile,
  OrderListFilters,
  SalesSummary,
} from "./types";
import type { OrderInput } from "./validation";
import { compressImageIfNeeded } from "./imageCompression";

const apiCache = new Map<string, { data: unknown; expiry: number }>();

function getCached<T>(key: string): T | null {
  const entry = apiCache.get(key);
  if (entry && entry.expiry > Date.now()) {
    return entry.data as T;
  }
  return null;
}

function setCached<T>(key: string, data: T, ttlMs: number) {
  apiCache.set(key, { data, expiry: Date.now() + ttlMs });
}

export function clearApiCache() {
  apiCache.clear();
}

async function parseOrThrow<T>(res: Response): Promise<T> {
  let data: { error?: string } = {};
  try {
    data = await res.json();
  } catch {
    // Response body was not JSON (e.g. Vercel 413 or edge proxy HTML error)
  }

  if (!res.ok) {
    if (res.status === 413) {
      throw new Error(
        "File is too large for the server. Please select a smaller file (under 4.5MB)."
      );
    }
    if (res.status === 401) {
      throw new Error(
        data.error || "Owner access required. Please verify your PIN/password."
      );
    }
    if (res.status === 404) {
      throw new Error(data.error || "Requested resource not found.");
    }
    throw new Error(
      data.error || `Server request failed (Status ${res.status}). Please try again.`
    );
  }
  return data as T;
}

export async function fetchOrders(
  filters: OrderListFilters
): Promise<{ orders: Order[]; totalCount: number }> {
  const params = new URLSearchParams();
  if (filters.status) params.set("status", filters.status);
  if (filters.urgency) params.set("urgency", filters.urgency);
  if (filters.category_text) params.set("category_text", filters.category_text);
  if (filters.size) params.set("size", filters.size);
  if (filters.search) params.set("search", filters.search);
  if (filters.date_from) params.set("date_from", filters.date_from);
  if (filters.date_to) params.set("date_to", filters.date_to);
  if (filters.page) params.set("page", String(filters.page));
  if (filters.page_size) params.set("page_size", String(filters.page_size));

  const res = await fetch(`/api/orders?${params.toString()}`);
  return parseOrThrow(res);
}

export async function fetchOrder(id: string): Promise<{ order: Order }> {
  const res = await fetch(`/api/orders/${id}`);
  return parseOrThrow(res);
}

export async function createOrderRequest(input: OrderInput): Promise<{ order: Order }> {
  clearApiCache();
  const res = await fetch("/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return parseOrThrow(res);
}

export async function updateOrderRequest(
  id: string,
  input: Partial<OrderInput>
): Promise<{ order: Order }> {
  clearApiCache();
  const res = await fetch(`/api/orders/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return parseOrThrow(res);
}

export async function updateOrderStatusRequest(
  id: string,
  production_status: string
): Promise<{ order: Order }> {
  clearApiCache();
  const res = await fetch(`/api/orders/${id}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ production_status }),
  });
  return parseOrThrow(res);
}

export async function batchUpdateOrderStatusRequest(
  ids: string[],
  status: string
): Promise<{ success: boolean; count: number }> {
  clearApiCache();
  const res = await fetch("/api/orders/batch-status", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ids, status }),
  });
  return parseOrThrow(res);
}

export async function updateOrderUrgencyRequest(
  id: string,
  urgency: "NORMAL" | "URGENT"
): Promise<{ order: Order }> {
  clearApiCache();
  const res = await fetch(`/api/orders/${id}/urgency`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ urgency }),
  });
  return parseOrThrow(res);
}

export async function uploadOrderFile(
  orderId: string,
  file: File,
  isPrimary = false
): Promise<{ file: OrderFile }> {
  let fileToUpload = file;
  if (typeof window !== "undefined") {
    fileToUpload = await compressImageIfNeeded(file);
  }

  const formData = new FormData();
  formData.append("file", fileToUpload);
  formData.append("is_primary", String(isPrimary));
  const res = await fetch(`/api/orders/${orderId}/files`, {
    method: "POST",
    body: formData,
  });
  return parseOrThrow(res);
}

export async function deleteOrderFileRequest(orderId: string, fileId: string): Promise<void> {
  const res = await fetch(`/api/orders/${orderId}/files/${fileId}`, { method: "DELETE" });
  await parseOrThrow(res);
}

export async function setPrimaryFileRequest(orderId: string, fileId: string): Promise<void> {
  const res = await fetch(`/api/orders/${orderId}/files/${fileId}/primary`, { method: "PATCH" });
  await parseOrThrow(res);
}

export async function saveDispatchDetails(
  orderId: string,
  details: {
    dispatch_date?: string | null;
    courier_name?: string | null;
    tracking_number?: string | null;
    notes?: string | null;
  }
): Promise<{ dispatch: DispatchDetails }> {
  const res = await fetch(`/api/orders/${orderId}/dispatch`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(details),
  });
  return parseOrThrow(res);
}

export async function fetchDashboardStats(forceFresh = false): Promise<{ stats: DashboardStats }> {
  if (!forceFresh) {
    const cached = getCached<{ stats: DashboardStats }>("stats");
    if (cached) return cached;
  }
  const res = await fetch("/api/dashboard/stats");
  const data = await parseOrThrow<{ stats: DashboardStats }>(res);
  setCached("stats", data, 10_000); // 10s client cache
  return data;
}

export async function fetchSizes(): Promise<{ sizes: string[] }> {
  const cached = getCached<{ sizes: string[] }>("sizes");
  if (cached) return cached;
  const res = await fetch("/api/sizes");
  const data = await parseOrThrow<{ sizes: string[] }>(res);
  setCached("sizes", data, 60_000); // 60s client cache
  return data;
}

export async function fetchOrderCategories(): Promise<{ categories: string[] }> {
  const cached = getCached<{ categories: string[] }>("categories");
  if (cached) return cached;
  const res = await fetch("/api/order-categories");
  const data = await parseOrThrow<{ categories: string[] }>(res);
  setCached("categories", data, 60_000); // 60s client cache
  return data;
}

export async function fetchSalesSummary(filters: {
  date_from?: string;
  date_to?: string;
}): Promise<{ summary: SalesSummary }> {
  const params = new URLSearchParams();
  if (filters.date_from) params.set("date_from", filters.date_from);
  if (filters.date_to) params.set("date_to", filters.date_to);
  const qs = params.toString();
  const res = await fetch(`/api/sales-summary${qs ? `?${qs}` : ""}`);
  return parseOrThrow(res);
}
