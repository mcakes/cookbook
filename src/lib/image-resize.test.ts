import { describe, it, expect } from "vitest";
import { downscaleImage, fitWithin } from "./image-resize";

describe("fitWithin", () => {
  it("caps the longest edge and keeps the aspect ratio", () => {
    expect(fitWithin(4000, 3000)).toEqual({ width: 1600, height: 1200 });
    expect(fitWithin(3000, 4000)).toEqual({ width: 1200, height: 1600 });
  });

  it("never enlarges a small image", () => {
    expect(fitWithin(800, 600)).toEqual({ width: 800, height: 600 });
  });
});

describe("downscaleImage", () => {
  it("falls back to the original file when the image can't be decoded", async () => {
    const file = new File(["not-an-image"], "Photo.PNG", { type: "image/png" });
    const result = await downscaleImage(file);
    expect(result.blob).toBe(file);
    expect(result.extension).toBe("png");
  });
});
