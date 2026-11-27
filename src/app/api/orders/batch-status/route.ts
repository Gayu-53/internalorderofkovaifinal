import { NextRequest, NextResponse } from "next/server";
import { batchUpdateOrderStatus } from "@/lib/orders";
import type { ProductionStatus } from "@/lib/types";

export async function PATCH(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request." }, { status: 400 });
  }

  const { ids, status } = (body || {}) as { ids?: unknown; status?: unknown };

  if (!Array.isArray(ids) || ids.length === 0) {
    return NextResponse.json({ error: "No orders selected." }, { status: 400 });
  }

  const validStatuses: ProductionStatus[] = ["PENDING", "PRODUCTION", "READY", "DISPATCHED"];
  if (typeof status !== "string" || !validStatuses.includes(status as ProductionStatus)) {
    return NextResponse.json({ error: "Invalid production status." }, { status: 400 });
  }

  try {
    const updatedCount = await batchUpdateOrderStatus(ids as string[], status as ProductionStatus);
    return NextResponse.json({ success: true, count: updatedCount });
  } catch (err) {
    console.error("Batch update status error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update selected orders." },
      { status: 500 }
    );
  }
}
