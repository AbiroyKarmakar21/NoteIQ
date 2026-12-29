export async function shrink(file) {
  if (!file || !file.type?.startsWith("image/")) {
    throw new Error("Please select valid image files (JPG, PNG, or WebP).");
  }
  let img;
  try {
    img = await createImageBitmap(file);
  } catch {
    throw new Error("Could not read a photo. Try a JPG, PNG, or WebP image.");
  }
  try {
    const maxDim = 1600;
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Your browser could not process the photo.");
    ctx.drawImage(img, 0, 0, width, height);
    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.82)
    );
    if (!blob) throw new Error("Could not compress the photo. Try another file.");
    return blob;
  } finally {
    img.close?.();
  }
}
