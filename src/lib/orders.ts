import "server-only";
import { getSupabaseAdmin, ORDER_FILES_BUCKET } from "./supabaseAdmin";
import { buildLineItemFromLegacyOrder, normalizeCustomFields, normalizeLineItems } from "./types";
import type {
  DashboardStats,
  DispatchDetails,
  Order,
  OrderFile,
  OrderListFilters,
  ProductionStatus,
  SalesSummary,
  UrgencyLevel,
} from "./types";
import type { OrderInput } from "./validation";

const SIGNED_URL_TTL_SECONDS = 60 * 60;

function normalizeOrder(raw: unknown): Order {
  const order = raw as Order;
  const customizationData = normalizeCustomFields(order.customization_data);
  const lineItems = normalizeLineItems(order.line_items);

  return {
    ...order,
    customization_data: customizationData,
    // Orders created before multi-product support have an empty
    // line_items array but real data in the legacy columns — build a
    // one-item array from those so every caller can just read line_items.
    line_items:
      lineItems.length > 0
        ? lineItems
        : buildLineItemFromLegacyOrder({
            category_text: order.category_text,
            product_text: order.product_text,
            quantity: order.quantity,
            size: order.size,
            colour: order.colour,
            customization_data: customizationData,
          }),
  };
}

async function batchAttachFileUrls(orders: Order[]): Promise<Order[]> {
  const allPaths = new Set<string>();

  for (const order of orders) {
    if (order.files && order.files.length > 0) {
      order.files.sort(
        (a, b) =>
          Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order
      );
      for (const file of order.files) {
        if (file.storage_path) allPaths.add(file.storage_path);
      }
    }
    if (order.line_items) {
      for (const item of order.line_items) {
        if (item.image_path) allPaths.add(item.image_path);
      }
    }
  }

  if (allPaths.size === 0) return orders;

  const supabase = getSupabaseAdmin();
  const uniquePaths = Array.from(allPaths);
  const { data, error } = await supabase.storage
    .from(ORDER_FILES_BUCKET)
    .createSignedUrls(uniquePaths, SIGNED_URL_TTL_SECONDS);

  if (error || !data) return orders;

  const urlMap = new Map<string, string | null>();
  data.forEach((item) => {
    if (item.path && item.signedUrl) {
      urlMap.set(item.path, item.signedUrl);
    }
  });

  for (const order of orders) {
    if (order.files) {
      order.files = order.files.map((f) => ({
        ...f,
        url: urlMap.get(f.storage_path) ?? null,
      }));
    }
    if (order.line_items) {
      const anyItemHasImagePath = order.line_items.some((item) => Boolean(item.image_path));
      order.line_items = order.line_items.map((item) => {
        let url = item.image_path ? (urlMap.get(item.image_path) ?? null) : null;
        // Legacy fallback ONLY for single-product orders created before per-product image_path existed
        if (
          !anyItemHasImagePath &&
          !url &&
          order.line_items.length === 1 &&
          order.files &&
          order.files.length === 1 &&
          order.files[0]?.url &&
          order.files[0].content_type?.startsWith("image/")
        ) {
          url = order.files[0].url;
        }
        return {
          ...item,
          image_url: url,
        };
      });
    }
  }

  return orders;
}

export async function generateOrderNumber(): Promise<string> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase.rpc("next_order_number");

  if (error) {
    if (
      error.message?.includes("fetch failed") ||
      error.details?.includes("ENOTFOUND") ||
      error.message?.includes("ENOTFOUND")
    ) {
      throw new Error(
        "Cannot connect to Supabase database. Your Supabase project is paused or offline. Please unpause/restore it in the Supabase Dashboard (https://supabase.com/dashboard)."
      );
    }

    // Fallback: If RPC function is not found or fails, generate next number from latest order
    try {
      const { data: latestOrder } = await supabase
        .from("orders")
        .select("order_number")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      let nextNum = 1;
      if (latestOrder?.order_number) {
        const parsed = parseInt(latestOrder.order_number.replace(/\D/g, ""), 10);
        if (!isNaN(parsed)) {
          nextNum = parsed + 1;
        }
      }
      return String(nextNum).padStart(4, "0");
    } catch {
      throw new Error(`Failed to generate order number: ${error.message}`);
    }
  }

  return data as string;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const supabase = getSupabaseAdmin();

  // Execute fast parallel COUNT(*) queries with head: true to avoid fetching entire table
  const [
    totalRes,
    pendingRes,
    productionRes,
    readyRes,
    dispatchedRes,
    urgentRes,
  ] = await Promise.all([
    supabase.from("orders").select("*", { count: "exact", head: true }),
    supabase
      .from("orders")
      .select("*", { count: "exact", head: true })
      .eq("production_status", "PENDING"),
    supabase
      .from("orders")
      .select("*", { count: "exact", head: true })
      .eq("production_status", "PRODUCTION"),
    supabase
      .from("orders")
      .select("*", { count: "exact", head: true })
      .eq("production_status", "READY"),
    supabase
      .from("orders")
      .select("*", { count: "exact", head: true })
      .eq("production_status", "DISPATCHED"),
    supabase
      .from("orders")
      .select("*", { count: "exact", head: true })
      .eq("urgency", "URGENT"),
  ]);

  if (totalRes.error) throw new Error(`Failed to load dashboard stats: ${totalRes.error.message}`);

  return {
    total: totalRes.count ?? 0,
    pending: pendingRes.count ?? 0,
    production: productionRes.count ?? 0,
    ready: readyRes.count ?? 0,
    dispatched: dispatchedRes.count ?? 0,
    urgent: urgentRes.count ?? 0,
  };
}

export async function listOrders(
  filters: OrderListFilters
): Promise<{ orders: Order[]; totalCount: number }> {
  const supabase = getSupabaseAdmin();
  const page = filters.page ?? 1;
  const pageSize = filters.page_size ?? 20;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from("orders")
    .select("*, files:order_files(*), dispatch:dispatch_details(*)", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (filters.status && filters.status !== "ALL") {
    query = query.eq("production_status", filters.status);
  }
  if (filters.urgency && filters.urgency !== "ALL") {
    query = query.eq("urgency", filters.urgency);
  }
  if (filters.category_text) {
    query = query.ilike("category_text", `%${filters.category_text}%`);
  }
  if (filters.size) {
    query = query.eq("size", filters.size);
  }
  if (filters.date_from) {
    query = query.gte("order_date", filters.date_from);
  }
  if (filters.date_to) {
    query = query.lte("order_date", filters.date_to);
  }
  if (filters.search) {
    const term = filters.search.trim();
    query = query.or(
      `order_number.ilike.%${term}%,customer_details.ilike.%${term}%,category_text.ilike.%${term}%,product_text.ilike.%${term}%`
    );
  }

  const { data, error, count } = await query;
  if (error) throw new Error(`Failed to load orders: ${error.message}`);

  const normalizedOrders = ((data ?? []) as unknown[]).map(normalizeOrder);
  const orders = await batchAttachFileUrls(normalizedOrders);

  return { orders, totalCount: count ?? 0 };
}

export async function getOrderById(id: string): Promise<Order | null> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("orders")
    .select("*, files:order_files(*), dispatch:dispatch_details(*)")
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(`Failed to load order: ${error.message}`);
  if (!data) return null;

  const [orderWithUrls] = await batchAttachFileUrls([normalizeOrder(data)]);
  return orderWithUrls ?? null;
}

export async function createOrder(input: OrderInput): Promise<Order> {
  const supabase = getSupabaseAdmin();
  const orderNumber = await generateOrderNumber();
  const firstItem = input.line_items[0];

  const { data, error } = await supabase
    .from("orders")
    .insert({
      order_number: orderNumber,
      customer_details: input.customer_details,
      line_items: input.line_items,
      // Mirror the first line item into the legacy columns so existing
      // search/filter-by-category/size queries keep working without
      // needing to search inside the JSONB array.
      category_text: firstItem?.category_text ?? null,
      product_text: firstItem?.product_text ?? null,
      quantity: firstItem?.quantity ?? 1,
      size: firstItem?.size ?? null,
      colour: firstItem?.colour ?? null,
      customization_data: firstItem?.customization_data ?? [],
      total_amount: input.total_amount ?? null,
      payment_status: input.payment_status,
      production_status: "PENDING",
      urgency: input.urgency ?? "NORMAL",
    })
    .select("*, files:order_files(*), dispatch:dispatch_details(*)")
    .single();

  if (error) throw new Error(`Failed to create order: ${error.message}`);
  invalidateOrderMetaCache();
  const [orderWithUrls] = await batchAttachFileUrls([normalizeOrder(data)]);
  return orderWithUrls ?? normalizeOrder(data);
}

export async function updateOrder(id: string, input: Partial<OrderInput>): Promise<Order> {
  const supabase = getSupabaseAdmin();
  const patch: Record<string, unknown> = {};

  if (input.customer_details !== undefined) patch.customer_details = input.customer_details;
  if (input.line_items !== undefined) {
    patch.line_items = input.line_items;
    const firstItem = input.line_items[0];
    patch.category_text = firstItem?.category_text ?? null;
    patch.product_text = firstItem?.product_text ?? null;
    patch.quantity = firstItem?.quantity ?? 1;
    patch.size = firstItem?.size ?? null;
    patch.colour = firstItem?.colour ?? null;
    patch.customization_data = firstItem?.customization_data ?? [];
  }
  if (input.total_amount !== undefined) patch.total_amount = input.total_amount ?? null;
  if (input.payment_status !== undefined) patch.payment_status = input.payment_status;
  if (input.urgency !== undefined) patch.urgency = input.urgency;

  const { data, error } = await supabase
    .from("orders")
    .update(patch)
    .eq("id", id)
    .select("*, files:order_files(*), dispatch:dispatch_details(*)")
    .single();

  if (error) throw new Error(`Failed to update order: ${error.message}`);
  invalidateOrderMetaCache();
  const [orderWithUrls] = await batchAttachFileUrls([normalizeOrder(data)]);
  return orderWithUrls ?? normalizeOrder(data);
}

async function deleteOrderFilesByOrderIds(orderIds: string[]): Promise<void> {
  if (!orderIds || orderIds.length === 0) return;
  const supabase = getSupabaseAdmin();
  const pathsToRemove = new Set<string>();

  // 1. Collect storage paths from order_files
  const { data: files } = await supabase
    .from("order_files")
    .select("id, storage_path")
    .in("order_id", orderIds);

  for (const f of files ?? []) {
    if (f.storage_path) pathsToRemove.add(f.storage_path);
  }

  // 2. Collect storage paths referenced in line_items and clear image references
  const { data: ordersData } = await supabase
    .from("orders")
    .select("id, line_items")
    .in("id", orderIds);

  for (const row of ordersData ?? []) {
    const rawItems = Array.isArray(row.line_items) ? row.line_items : [];
    let modified = false;
    const cleanedItems = rawItems.map((it: Record<string, unknown>) => {
      if (typeof it.image_path === "string" && it.image_path) {
        pathsToRemove.add(it.image_path);
      }
      const hasImage =
        (it.image_path !== null && it.image_path !== undefined) ||
        (it.image_url !== null && it.image_url !== undefined);
      if (hasImage) {
        modified = true;
        return { ...it, image_path: null, image_url: null };
      }
      return it;
    });

    if (modified) {
      await supabase
        .from("orders")
        .update({ line_items: cleanedItems })
        .eq("id", row.id);
    }
  }

  // 3. Also list each order's storage folder to catch any remaining files
  for (const orderId of orderIds) {
    try {
      const { data: listed } = await supabase.storage
        .from(ORDER_FILES_BUCKET)
        .list(orderId, { limit: 1000 });
      for (const obj of listed ?? []) {
        if (obj.name && obj.id) {
          pathsToRemove.add(`${orderId}/${obj.name}`);
        }
      }
    } catch {
      // Non-fatal if folder does not exist
    }
  }

  // 4. Delete files from Supabase Storage bucket
  const allPaths = Array.from(pathsToRemove);
  for (let i = 0; i < allPaths.length; i += 100) {
    const chunk = allPaths.slice(i, i + 100);
    const { error: storageErr } = await supabase.storage
      .from(ORDER_FILES_BUCKET)
      .remove(chunk);
    if (storageErr) {
      console.error("Failed to delete dispatched order files from storage:", storageErr);
    }
  }

  // 5. Delete order_files database records
  if (files && files.length > 0) {
    const { error: dbErr } = await supabase
      .from("order_files")
      .delete()
      .in("order_id", orderIds);
    if (dbErr) {
      console.error("Failed to delete dispatched order_files records:", dbErr);
    }
  }
}

export async function updateOrderStatus(id: string, status: ProductionStatus): Promise<Order> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("orders")
    .update({ production_status: status })
    .eq("id", id)
    .select("*, files:order_files(*), dispatch:dispatch_details(*)")
    .single();

  if (error) throw new Error(`Failed to update order status: ${error.message}`);

  if (status === "DISPATCHED") {
    await deleteOrderFilesByOrderIds([id]);
    const refreshed = await getOrderById(id);
    if (refreshed) return refreshed;
  }

  const [orderWithUrls] = await batchAttachFileUrls([normalizeOrder(data)]);
  return orderWithUrls ?? normalizeOrder(data);
}

export async function batchUpdateOrderStatus(ids: string[], status: ProductionStatus): Promise<number> {
  if (!ids || ids.length === 0) return 0;
  const supabase = getSupabaseAdmin();
  const { error, count } = await supabase
    .from("orders")
    .update({ production_status: status })
    .in("id", ids);

  if (error) throw new Error(`Failed to update orders: ${error.message}`);

  if (status === "DISPATCHED") {
    await deleteOrderFilesByOrderIds(ids);
  }

  return count ?? ids.length;
}

export async function updateOrderUrgency(id: string, urgency: UrgencyLevel): Promise<Order> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("orders")
    .update({ urgency })
    .eq("id", id)
    .select("*, files:order_files(*), dispatch:dispatch_details(*)")
    .single();

  if (error) throw new Error(`Failed to update urgency: ${error.message}`);
  const [orderWithUrls] = await batchAttachFileUrls([normalizeOrder(data)]);
  return orderWithUrls ?? normalizeOrder(data);
}

export async function upsertDispatchDetails(
  orderId: string,
  details: Partial<DispatchDetails>
): Promise<DispatchDetails> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("dispatch_details")
    .upsert(
      {
        order_id: orderId,
        dispatch_date: details.dispatch_date ?? null,
        courier_name: details.courier_name ?? null,
        tracking_number: details.tracking_number ?? null,
        notes: details.notes ?? null,
      },
      { onConflict: "order_id" }
    )
    .select()
    .single();

  if (error) throw new Error(`Failed to save dispatch details: ${error.message}`);
  return data as DispatchDetails;
}

export async function addOrderFile(
  orderId: string,
  storagePath: string,
  originalFilename: string,
  contentType: string,
  fileSizeBytes: number,
  isPrimary: boolean,
  sortOrder: number
): Promise<OrderFile> {
  const supabase = getSupabaseAdmin();

  if (isPrimary) {
    await supabase
      .from("order_files")
      .update({ is_primary: false })
      .eq("order_id", orderId)
      .eq("is_primary", true);
  }

  const { data, error } = await supabase
    .from("order_files")
    .insert({
      order_id: orderId,
      storage_path: storagePath,
      original_filename: originalFilename,
      content_type: contentType,
      file_size_bytes: fileSizeBytes,
      is_primary: isPrimary,
      sort_order: sortOrder,
    })
    .select()
    .single();

  if (error) throw new Error(`Failed to save file record: ${error.message}`);
  return data as OrderFile;
}
export async function deleteOrder(orderId: string): Promise<void> {
  const supabase = getSupabaseAdmin();

  // 1. Get all files belonging to this order
  const { data: files, error: filesFetchError } = await supabase
    .from("order_files")
    .select("id, storage_path")
    .eq("order_id", orderId);

  if (filesFetchError) {
    throw new Error(
      `Failed to load order files: ${filesFetchError.message}`
    );
  }

  // 2. Delete the actual files from Supabase Storage
  if (files && files.length > 0) {
    const storagePaths = files
      .map((file) => file.storage_path)
      .filter(Boolean);

    if (storagePaths.length > 0) {
      const { error: storageError } = await supabase.storage
        .from(ORDER_FILES_BUCKET)
        .remove(storagePaths);

      if (storageError) {
        throw new Error(
          `Failed to delete order files from storage: ${storageError.message}`
        );
      }
    }

    // 3. Delete the order_files database records
    const { error: filesDeleteError } = await supabase
      .from("order_files")
      .delete()
      .eq("order_id", orderId);

    if (filesDeleteError) {
      throw new Error(
        `Failed to delete order file records: ${filesDeleteError.message}`
      );
    }
  }

  // 4. Delete dispatch details for this order
  const { error: dispatchDeleteError } = await supabase
    .from("dispatch_details")
    .delete()
    .eq("order_id", orderId);

  if (dispatchDeleteError) {
    throw new Error(
      `Failed to delete dispatch details: ${dispatchDeleteError.message}`
    );
  }

  // 5. Finally delete the order itself
  const { data: deletedOrder, error: orderDeleteError } = await supabase
    .from("orders")
    .delete()
    .eq("id", orderId)
    .select("id")
    .maybeSingle();

  if (orderDeleteError) {
    throw new Error(
      `Failed to delete order: ${orderDeleteError.message}`
    );
  }

  if (!deletedOrder) {
    throw new Error("Order not found.");
  }
  invalidateOrderMetaCache();
}

export async function deleteOrderFile(fileId: string): Promise<void> {
  const supabase = getSupabaseAdmin();
  const { data: file, error: fetchError } = await supabase
    .from("order_files")
    .select("*")
    .eq("id", fileId)
    .maybeSingle();

  if (fetchError) throw new Error(`Failed to find file: ${fetchError.message}`);
  if (!file) return;

  await supabase.storage.from(ORDER_FILES_BUCKET).remove([file.storage_path]);

  const { error: deleteError } = await supabase.from("order_files").delete().eq("id", fileId);
  if (deleteError) throw new Error(`Failed to delete file record: ${deleteError.message}`);
}

export async function setPrimaryFile(orderId: string, fileId: string): Promise<void> {
  const supabase = getSupabaseAdmin();
  await supabase
    .from("order_files")
    .update({ is_primary: false })
    .eq("order_id", orderId)
    .eq("is_primary", true);

  const { error } = await supabase.from("order_files").update({ is_primary: true }).eq("id", fileId);
  if (error) throw new Error(`Failed to set primary file: ${error.message}`);
}

export async function uploadOrderFileBlob(
  orderId: string,
  file: Buffer,
  contentType: string,
  originalFilename: string
): Promise<string> {
  const supabase = getSupabaseAdmin();
  const rawExt = originalFilename.includes(".")
    ? originalFilename.split(".").pop()
    : "bin";
  const extension = (rawExt || "bin").toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
  const path = `${orderId}/${crypto.randomUUID()}.${extension}`;

  const { error } = await supabase.storage
    .from(ORDER_FILES_BUCKET)
    .upload(path, file, { contentType, upsert: false });

  if (error) throw new Error(`Failed to upload file to storage: ${error.message}`);
  return path;
}

export async function getOrderFileSignedUrl(storagePath: string): Promise<string | null> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase.storage
    .from(ORDER_FILES_BUCKET)
    .createSignedUrl(storagePath, SIGNED_URL_TTL_SECONDS);

  if (error || !data) return null;
  return data.signedUrl;
}

// In-memory cache for distinct sizes and categories (60s TTL)
let cachedSizes: { data: string[]; expiry: number } | null = null;
let cachedCategories: { data: string[]; expiry: number } | null = null;
const META_CACHE_TTL_MS = 60 * 1000;

export function invalidateOrderMetaCache() {
  cachedSizes = null;
  cachedCategories = null;
}

export async function getDistinctSizes(): Promise<string[]> {
  const now = Date.now();
  if (cachedSizes && cachedSizes.expiry > now) {
    return cachedSizes.data;
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("orders")
    .select("size")
    .not("size", "is", null)
    .limit(1000);

  if (error) throw new Error(`Failed to load sizes: ${error.message}`);
  const sizes = new Set((data ?? []).map((r) => r.size as string).filter(Boolean));
  const sorted = Array.from(sizes).sort();
  cachedSizes = { data: sorted, expiry: now + META_CACHE_TTL_MS };
  return sorted;
}

export async function getDistinctCategoryTexts(): Promise<string[]> {
  const now = Date.now();
  if (cachedCategories && cachedCategories.expiry > now) {
    return cachedCategories.data;
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("orders")
    .select("category_text")
    .not("category_text", "is", null)
    .limit(1000);

  if (error) throw new Error(`Failed to load categories: ${error.message}`);
  const values = new Set((data ?? []).map((r) => r.category_text as string).filter(Boolean));
  const sorted = Array.from(values).sort();
  cachedCategories = { data: sorted, expiry: now + META_CACHE_TTL_MS };
  return sorted;
}

export async function getSalesSummary(filters: {
  date_from?: string;
  date_to?: string;
}): Promise<SalesSummary> {
  const supabase = getSupabaseAdmin();
  let query = supabase
    .from("orders")
    .select("order_date, total_amount")
    .order("order_date", { ascending: false });

  if (filters.date_from) {
    query = query.gte("order_date", filters.date_from);
  }
  if (filters.date_to) {
    query = query.lte("order_date", filters.date_to);
  }

  // If no date filter is specified, default to past 60 days to prevent excessive payload transfer
  if (!filters.date_from && !filters.date_to) {
    const defaultFrom = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString();
    query = query.gte("order_date", defaultFrom);
  }

  const { data, error } = await query;
  if (error) throw new Error(`Failed to load sales summary: ${error.message}`);

  const rows = data ?? [];
  const byDate = new Map<string, { order_count: number; total_sales: number }>();

  for (const row of rows) {
    const date = new Date(row.order_date as string).toISOString().slice(0, 10);
    const existing = byDate.get(date) ?? { order_count: 0, total_sales: 0 };
    existing.order_count += 1;
    existing.total_sales += Number(row.total_amount ?? 0);
    byDate.set(date, existing);
  }

  const summaryRows = Array.from(byDate.entries())
    .map(([date, v]) => ({ date, ...v }))
    .sort((a, b) => (a.date < b.date ? 1 : -1));

  return {
    rows: summaryRows,
    totalOrders: rows.length,
    totalSales: rows.reduce((sum, r) => sum + Number(r.total_amount ?? 0), 0),
  };
}
