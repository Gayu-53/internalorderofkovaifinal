import { NextRequest, NextResponse } from "next/server";
import { setPrimaryFile } from "@/lib/orders";

const OWNER_COOKIE = "owner_access";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; fileId: string }> }
) {
  const ownerAccess = req.cookies.get(OWNER_COOKIE)?.value;
  if (ownerAccess !== "authorized") {
    return NextResponse.json(
      { error: "Owner access required." },
      { status: 401 }
    );
  }

  const { id: orderId, fileId } = await params;

  try {
    await setPrimaryFile(orderId, fileId);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Set primary file error:", err);
    const message = err instanceof Error ? err.message : "Unable to update primary file.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
