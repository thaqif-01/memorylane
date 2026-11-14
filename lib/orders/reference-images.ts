// Browser-side preparation of design reference images.
//
// Customers may choose JPG, PNG or WebP images up to 5 MB each. The whole
// request must stay under Vercel's 4.5 MB body limit, so any image above
// TARGET_BYTES is redrawn on a canvas as a JPEG (longest edge 2400 px,
// lowering quality until it fits). Smaller images are sent untouched.

const TARGET_BYTES = 1.3 * 1024 * 1024;
const MAX_EDGE = 2400;

function canvasToBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
}

export async function prepareReferenceImage(file: File): Promise<File> {
  if (file.size <= TARGET_BYTES) return file;

  const bitmap = await createImageBitmap(file);
  let scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available");

  const baseName = file.name.replace(/\.[^.]+$/, "") || "reference";
  for (let attempt = 0; attempt < 6; attempt++) {
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    // White behind transparent PNG areas, which JPEG can't keep.
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await canvasToBlob(canvas, attempt < 3 ? 0.86 - attempt * 0.08 : 0.72);
    if (blob && blob.size <= TARGET_BYTES) {
      bitmap.close();
      return new File([blob], `${baseName}.jpg`, { type: "image/jpeg" });
    }
    if (attempt >= 2) scale *= 0.8;
  }
  bitmap.close();
  throw new Error("Image too large after resizing");
}
