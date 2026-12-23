import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";
import { storage } from "@/lib/firebase";
import { STORAGE_PATHS } from "@/lib/constants";

/** Sanitize a filename: keep alphanumerics, hyphens, dots; collapse the rest. */
function sanitizeFilename(name: string): string {
  return name
    .replace(/[^a-zA-Z0-9.\-_]/g, "-")
    .replace(/-{2,}/g, "-")
    .toLowerCase();
}

export type ImageFolder = (typeof STORAGE_PATHS)[keyof typeof STORAGE_PATHS];

/** Longest side of an uploaded photo; the largest the site ever displays. */
const MAX_SIDE = 2000;

/**
 * Shrink phone photos in the browser before upload (WebP keeps transparency).
 * Falls back to the original file if the browser cannot convert it.
 */
async function shrink(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size < 1_000_000) return file;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.86));
    return blob && blob.size < file.size ? blob : file;
  } catch {
    return file;
  }
}

/**
 * Upload an image to Firebase Storage.
 * Returns the public download URL.
 */
export async function uploadImage(folder: ImageFolder, original: File): Promise<string> {
  const file = await shrink(original);
  const filename = `${Date.now()}-${sanitizeFilename(original.name)}`;
  const storageRef = ref(storage, `${folder}/${filename}`);

  await uploadBytes(storageRef, file, {
    contentType: file.type,
  });

  return getDownloadURL(storageRef);
}

/**
 * Delete a news image from Firebase Storage.
 * Fails silently — deletion errors must not block parent operations.
 */
export async function deleteNewsImage(imageUrl: string): Promise<void> {
  try {
    // Firebase Storage download URLs contain the path after /o/ (URL-encoded)
    const url = new URL(imageUrl);
    const pathMatch = url.pathname.match(/\/o\/(.+)/);
    if (!pathMatch) return;

    const storagePath = decodeURIComponent(pathMatch[1]);
    const storageRef = ref(storage, storagePath);
    await deleteObject(storageRef);
  } catch {
    // Silently ignore — the image may already be deleted or the URL malformed
  }
}
