'use client';

/**
 * Loads an image File into an HTMLImageElement.
 */
function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = reject;
    img.src = url;
  });
}

/**
 * Detects whether the image has a predominantly dark background.
 * Samples 1% of pixels and checks average brightness.
 */
function isDarkBackground(imageData: ImageData): boolean {
  let totalBrightness = 0;
  const pixels = imageData.data;
  const sampleCount = Math.max(1, Math.floor(pixels.length / 4 / 100));

  for (let i = 0; i < sampleCount; i++) {
    const offset = i * 400; // Every 100th pixel
    if (offset + 2 >= pixels.length) break;
    const gray =
      0.299 * pixels[offset] +
      0.587 * pixels[offset + 1] +
      0.114 * pixels[offset + 2];
    totalBrightness += gray;
  }

  const avgBrightness = totalBrightness / sampleCount;
  return avgBrightness < 128;
}

/**
 * Pre-processes an image for optimal OCR accuracy:
 * 1. Load into canvas
 * 2. Upscale if too small (< 800px wide)
 * 3. Convert to grayscale
 * 4. Conditionally invert if dark background
 * 5. Apply threshold (push to pure black/white)
 */
async function preprocessImage(file: File): Promise<HTMLCanvasElement> {
  const img = await loadImage(file);

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;

  // Upscale small images for better OCR accuracy
  const scale = img.naturalWidth < 800 ? 2 : 1;
  canvas.width = img.naturalWidth * scale;
  canvas.height = img.naturalHeight * scale;
  ctx.scale(scale, scale);
  ctx.drawImage(img, 0, 0);

  // Get pixel data
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;
  const dark = isDarkBackground(imageData);

  for (let i = 0; i < data.length; i += 4) {
    // Convert to grayscale (luminance formula)
    let gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];

    // Invert if dark background (dark mode screenshot)
    if (dark) {
      gray = 255 - gray;
    }

    // Threshold: push to pure black or pure white
    const binary = gray > 128 ? 255 : 0;

    data[i] = binary;
    data[i + 1] = binary;
    data[i + 2] = binary;
    // Alpha (data[i+3]) unchanged
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas;
}

/**
 * Extracts raw text from a screenshot image using Tesseract.js (WASM, fully in-browser).
 */
export async function extractTextFromImage(file: File): Promise<string> {
  // Dynamically import Tesseract to avoid SSR issues in Next.js
  const Tesseract = (await import('tesseract.js')).default;

  const processedCanvas = await preprocessImage(file);

  const result = await Tesseract.recognize(processedCanvas, 'eng', {
    // @ts-expect-error - Tesseract config keys not fully typed
    tessedit_char_whitelist:
      'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,/ -#',
    tessedit_pageseg_mode: '6', // SINGLE_BLOCK
  });

  return result.data.text;
}
