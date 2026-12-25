/** The size of the uploaded photo, which is also the shape of the frames. The API accepts a little more. */
export const PHOTO_WIDTH = 960;
export const PHOTO_HEIGHT = 1200;

const ASPECT = PHOTO_WIDTH / PHOTO_HEIGHT;

export interface Size {
  width: number;
  height: number;
}

/** The part of an image that fills the frame, in pixels of the image. */
export interface Crop extends Size {
  x: number;
  y: number;
}

const clamp = (value: number, max: number) => Math.min(Math.max(value, 0), max);

/** The part around a center, moved so that it doesn't reach over the edges. Zoom 1 shows as much as possible. */
const cropAround = (image: Size, zoom: number, centerX: number, centerY: number): Crop => {
  const width = Math.min(image.width, image.height * ASPECT) / zoom;
  const height = width / ASPECT;
  return {
    x: clamp(centerX - width / 2, image.width - width),
    y: clamp(centerY - height / 2, image.height - height),
    width,
    height
  };
}

export const initialCrop = (image: Size) => cropAround(image, 1, image.width / 2, image.height / 2);

export const zoomOf = (image: Size, crop: Crop) => initialCrop(image).width / crop.width;

/** Keeps the middle of the frame where it is. */
export const zoomTo = (image: Size, crop: Crop, zoom: number) =>
  cropAround(image, zoom, crop.x + crop.width / 2, crop.y + crop.height / 2);

/** Moves the image with the finger. The distance is in widths of the frame. */
export const drag = (image: Size, crop: Crop, right: number, down: number) => cropAround(
  image,
  zoomOf(image, crop),
  crop.x + crop.width / 2 - right * crop.width,
  crop.y + crop.height / 2 - down * crop.width
);
