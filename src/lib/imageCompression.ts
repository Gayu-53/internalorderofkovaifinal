import imageCompression from "browser-image-compression";

/**
 * Compresses image files on the client before upload so they stay safely
 * under Vercel's 4.5MB serverless payload limit while preserving visual quality.
 */
export async function compressImageIfNeeded(file: File): Promise<File> {
  // Only compress raster images; skip SVGs and animated GIFs
  if (
    !file.type.startsWith("image/") ||
    file.type === "image/svg+xml" ||
    file.type === "image/gif"
  ) {
    return file;
  }

  // Files under 1.5MB do not risk hitting Vercel's 4.5MB limit
  if (file.size <= 1.5 * 1024 * 1024) {
    return file;
  }

  try {
    const options = {
      maxSizeMB: 2.5, // Well below Vercel's 4.5MB serverless limit
      maxWidthOrHeight: 2560, // Preserves high resolution for photo frame previews
      useWebWorker: true,
      fileType: file.type,
    };

    const compressedBlob = await imageCompression(file, options);
    return new File([compressedBlob], file.name, {
      type: compressedBlob.type || file.type,
      lastModified: Date.now(),
    });
  } catch (err) {
    console.warn("Client-side image compression skipped or failed:", err);
    return file;
  }
}
