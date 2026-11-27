import { NextRequest, NextResponse } from "next/server";
import { deleteOrderFile } from "@/lib/orders";

const OWNER_COOKIE = "owner_access";

export async function DELETE(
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

  const { fileId } = await params;

  try {
    await deleteOrderFile(fileId);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Delete order file error:", err);
    const message = err instanceof Error ? err.message : "Unable to remove file.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
