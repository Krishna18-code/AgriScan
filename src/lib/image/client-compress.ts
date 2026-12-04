export const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

export const MAX_RAW_FILE_BYTES = 20 * 1024 * 1024; // 20 MB raw phone photo limit
const MAX_DIMENSION_PX = 1280;
const PREVIEW_DIMENSION_PX = 480;

export interface CompressedPhotoResult {
  file: File;
  previewDataUrl: string;
  originalBytes: number;
  compressedBytes: number;
}

function loadHtmlImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read this image file."));
    };
    img.src = url;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Could not compress this photo."));
          return;
        }
        resolve(blob);
      },
      mimeType,
      quality
    );
  });
}

function scaledDimensions(
  width: number,
  height: number,
  maxEdge: number
): { width: number; height: number } {
  if (width <= maxEdge && height <= maxEdge) {
    return { width, height };
  }
  if (width >= height) {
    return {
      width: maxEdge,
      height: Math.max(1, Math.round((height * maxEdge) / width)),
    };
  }
  return {
    width: Math.max(1, Math.round((width * maxEdge) / height)),
    height: maxEdge,
  };
}

/**
 * Compresses an uploaded/camera plant photo in the browser via Canvas.
 * Re-encoding onto canvas also strips client-side EXIF GPS metadata.
 */
export async function compressPlantImage(
  file: File
): Promise<CompressedPhotoResult> {
  if (!ALLOWED_IMAGE_TYPES.has(file.type.toLowerCase())) {
    throw new Error(
      "Please choose a JPG, PNG, or WebP photo of your plant."
    );
  }
  if (file.size === 0) {
    throw new Error("This photo file looks empty. Please pick another one.");
  }
  if (file.size > MAX_RAW_FILE_BYTES) {
    throw new Error(
      "This photo is too large (over 20 MB). Please choose a smaller photo."
    );
  }

  let source: ImageBitmap | HTMLImageElement;
  let naturalWidth: number;
  let naturalHeight: number;
  let cleanupBitmap = false;

  if (typeof createImageBitmap === "function") {
    const bitmap = await createImageBitmap(file);
    source = bitmap;
    naturalWidth = bitmap.width;
    naturalHeight = bitmap.height;
    cleanupBitmap = true;
  } else {
    const img = await loadHtmlImage(file);
    source = img;
    naturalWidth = img.naturalWidth;
    naturalHeight = img.naturalHeight;
  }

  try {
    const target = scaledDimensions(naturalWidth, naturalHeight, MAX_DIMENSION_PX);
    const canvas = document.createElement("canvas");
    canvas.width = target.width;
    canvas.height = target.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Browser image canvas is unavailable.");
    }
    ctx.drawImage(source, 0, 0, target.width, target.height);

    let quality = 0.82;
    let blob = await canvasToBlob(canvas, "image/jpeg", quality);
    while (blob.size > 1.5 * 1024 * 1024 && quality > 0.5) {
      quality -= 0.1;
      blob = await canvasToBlob(canvas, "image/jpeg", quality);
    }

    // Small preview thumbnail safe for sessionStorage
    const previewDims = scaledDimensions(
      naturalWidth,
      naturalHeight,
      PREVIEW_DIMENSION_PX
    );
    const previewCanvas = document.createElement("canvas");
    previewCanvas.width = previewDims.width;
    previewCanvas.height = previewDims.height;
    const previewCtx = previewCanvas.getContext("2d");
    let previewDataUrl = "";
    if (previewCtx) {
      previewCtx.drawImage(source, 0, 0, previewDims.width, previewDims.height);
      previewDataUrl = previewCanvas.toDataURL("image/jpeg", 0.7);
    }

    const baseName = file.name.replace(/\.[^.]+$/, "") || "plant-photo";
    const compressedFile = new File([blob], `${baseName}.jpg`, {
      type: "image/jpeg",
      lastModified: Date.now(),
    });

    return {
      file: compressedFile,
      previewDataUrl,
      originalBytes: file.size,
      compressedBytes: compressedFile.size,
    };
  } finally {
    if (cleanupBitmap && "close" in source) {
      source.close();
    }
  }
}
