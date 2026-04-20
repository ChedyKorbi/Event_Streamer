// Image validation utilities for UploadThing

// Valid image MIME types
export const VALID_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const;

// Maximum file sizes
export const MAX_AVATAR_SIZE = 4 * 1024 * 1024; // 4MB
export const MAX_COVER_SIZE = 8 * 1024 * 1024; // 8MB

// Image validation result
export interface ImageValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Validates an image file before upload
 */
export function validateImageFile(
  file: File,
  maxSize: number = MAX_AVATAR_SIZE
): ImageValidationResult {
  // Check file size
  if (file.size > maxSize) {
    return {
      valid: false,
      error: `File size too large. Maximum size is ${maxSize / (1024 * 1024)}MB`,
    };
  }

  // Check file type
  if (!VALID_IMAGE_TYPES.includes(file.type as (typeof VALID_IMAGE_TYPES)[number])) {
    return {
      valid: false,
      error: `Invalid file type. Allowed types: ${VALID_IMAGE_TYPES.map((t) => t.replace("image/", "")).join(", ")}`,
    };
  }

  return { valid: true };
}

/**
 * Converts a File to a base64 data URL for preview
 */
export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target?.result as string);
    reader.onerror = (e) => reject(e);
    reader.readAsDataURL(file);
  });
}
