import { describe, expect, it } from "vitest";
import { drag, initialCrop, zoomOf, zoomTo } from "./photoCrop";

const landscape = { width: 4000, height: 3000 };
const portrait = { width: 3000, height: 4000 };

describe('initialCrop', () => {
  it.each([
    ['landscape', landscape, { x: 800, y: 0, width: 2400, height: 3000 }],
    ['portrait', portrait, { x: 0, y: 125, width: 3000, height: 3750 }]
  ])('shows as much as possible of the middle of a %s photo', (_shape, image, crop) => {
    expect(initialCrop(image)).toEqual(crop);
  });
});

it('zoomTo keeps the middle of the frame', () => {
  const crop = zoomTo(landscape, initialCrop(landscape), 2);

  expect(crop).toEqual({ x: 1400, y: 750, width: 1200, height: 1500 });
  expect(zoomOf(landscape, crop)).toBe(2);
});

describe('drag', () => {
  const zoomed = zoomTo(landscape, initialCrop(landscape), 2);

  it('moves the photo with the finger', () => {
    expect(drag(landscape, zoomed, 0.5, -0.25)).toEqual({ x: 800, y: 1050, width: 1200, height: 1500 });
  });

  it('stops at the edges of the photo', () => {
    expect(drag(landscape, zoomed, 9, 9)).toMatchObject({ x: 0, y: 0 });
    expect(drag(landscape, zoomed, -9, -9)).toMatchObject({ x: 2800, y: 1500 });
  });
});

it('zooming out at an edge keeps the frame filled', () => {
  const corner = drag(portrait, zoomTo(portrait, initialCrop(portrait), 4), -9, -9);

  expect(zoomTo(portrait, corner, 1)).toEqual({ x: 0, y: 250, width: 3000, height: 3750 });
});
