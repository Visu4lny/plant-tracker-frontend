import { PHOTO_HEIGHT, PHOTO_WIDTH, type Crop } from "./photoCrop";

/** The browser turns the image the right way up, here and when drawing it. */
export const openImage = async (file: File) => {
  const image = new Image();
  image.src = URL.createObjectURL(file);
  try {
    await image.decode();
    return image;
  } catch {
    URL.revokeObjectURL(image.src);
    throw new Error("This browser can't open that file. Choose a JPEG or PNG");
  }
}

/** Draws the part as a new JPEG, which has none of the metadata of the file, such as its location. */
export const cropToJpeg = async (image: HTMLImageElement, crop: Crop) => {
  const canvas = document.createElement('canvas');
  canvas.width = PHOTO_WIDTH;
  canvas.height = PHOTO_HEIGHT;
  const context = canvas.getContext('2d')!;
  // Transparent parts would turn black
  context.fillStyle = '#fff';
  context.fillRect(0, 0, PHOTO_WIDTH, PHOTO_HEIGHT);
  context.drawImage(image, crop.x, crop.y, crop.width, crop.height, 0, 0, PHOTO_WIDTH, PHOTO_HEIGHT);
  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.85));
  if (!blob) throw new Error("This browser couldn't save the photo");
  return blob;
}
