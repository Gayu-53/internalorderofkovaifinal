import { NextRequest, NextResponse } from "next/server";
import {
  addOrderFile,
  getOrderById,
  getOrderFileSignedUrl,
  uploadOrderFileBlob,
} from "@/lib/orders";
import { validateOrderFile } from "@/lib/validation";

const OWNER_COOKIE = "owner_access";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  // Server-side authentication check for custom PIN/password
  const ownerAccess = req.cookies.get(OWNER_COOKIE)?.value;
  if (ownerAccess !== "authorized") {
    return NextResponse.json(
      { error: "Owner access required." },
      { status: 401 }
    );
  }

  const { id: orderId } = await params;

  const order = await getOrderById(orderId);
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "Invalid upload request." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided." }, { status: 400 });
  }

  const validationError = validateOrderFile(file);
  if (validationError) {
    return NextResponse.json({ error: validationError }, { status: 400 });
  }

  const isPrimary = formData.get("is_primary") === "true";
  const existingCount = order.files?.length ?? 0;

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const storagePath = await uploadOrderFileBlob(
      orderId,
      buffer,
      file.type || "application/octet-stream",
      file.name
    );
    const savedFile = await addOrderFile(
      orderId,
      storagePath,
      file.name,
      file.type || "application/octet-stream",
      file.size,
      isPrimary || existingCount === 0,
      existingCount
    );

    // Generate signed URL so newly uploaded file can immediately render and download
    const url = await getOrderFileSignedUrl(storagePath);

    return NextResponse.json({ file: { ...savedFile, url } }, { status: 201 });
  } catch (err) {
    console.error("Order file upload failed:", err);
    const message =
      err instanceof Error ? err.message : "File upload failed. Please try again.";
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
