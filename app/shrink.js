export async function shrink(file) {
  let img;
  try {
    img = await createImageBitmap(file);
  } catch {
    throw new Error("Could not read a photo. Use a JPG or PNG.");
  }
  const scale = Math.min(1, 1600 / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = img.width * scale;
  canvas.height = img.height * scale;
  canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
  return new Promise(done => canvas.toBlob(done, "image/jpeg", 0.8));
}