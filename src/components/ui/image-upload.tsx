"use client";

import { useState, useRef, useCallback } from "react";
import Image from "next/image";
import { Camera, X, Upload, Loader2 } from "lucide-react";
import clsx from "clsx";
import { fileToDataUrl, validateImageFile, MAX_AVATAR_SIZE, MAX_COVER_SIZE } from "@/lib/storage-utils";

export interface ImageUploadProps {
  /** Current image URL (if any) */
  currentImageUrl?: string | null;
  /** Callback when image is selected (returns File object) */
  onImageSelect: (file: File) => void;
  /** Callback to remove current image */
  onImageRemove?: () => void;
  /** Shape of the upload area */
  shape?: "circle" | "square" | "rounded";
  /** Size of the upload area */
  size?: "sm" | "md" | "lg" | "xl";
  /** Label text shown below the upload area */
  label?: string;
  /** Helper text */
  helperText?: string;
  /** Whether upload is in progress */
  isUploading?: boolean;
  /** Upload progress percentage (0-100) */
  uploadProgress?: number;
  /** Error message to display */
  error?: string | null;
  /** Aspect ratio for the preview */
  aspectRatio?: "square" | "video" | "wide";
}

const sizeClasses = {
  sm: "w-16 h-16",
  md: "w-24 h-24",
  lg: "w-32 h-32",
  xl: "w-40 h-40",
};

const shapeClasses = {
  circle: "rounded-full",
  square: "rounded-none",
  rounded: "rounded-xl",
};

const aspectRatioClasses = {
  square: "aspect-square",
  video: "aspect-video",
  wide: "aspect-[21/9]",
};

/**
 * Professional image upload component with preview, validation, and loading states.
 * Follows the design system with gold accents and premium styling.
 */
export function ImageUpload({
  currentImageUrl,
  onImageSelect,
  onImageRemove,
  shape = "circle",
  size = "lg",
  label,
  helperText = "JPG, PNG, WebP up to 5MB",
  isUploading = false,
  uploadProgress,
  error,
  aspectRatio = "square",
}: ImageUploadProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const displayError = error || validationError;

  const handleFile = useCallback(
    async (file: File) => {
      setValidationError(null);

      const validation = validateImageFile(file, MAX_AVATAR_SIZE);
      if (!validation.valid) {
        setValidationError(validation.error || "Invalid file");
        return;
      }

      // Generate preview
      try {
        const dataUrl = await fileToDataUrl(file);
        setPreviewUrl(dataUrl);
        onImageSelect(file);
      } catch (err) {
        setValidationError("Failed to preview image");
      }
    },
    [onImageSelect]
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        void handleFile(file);
      }
    },
    [handleFile]
  );

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);

      const file = e.dataTransfer.files?.[0];
      if (file) {
        void handleFile(file);
      }
    },
    [handleFile]
  );

  const handleRemove = useCallback(() => {
    setPreviewUrl(null);
    setValidationError(null);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
    onImageRemove?.();
  }, [onImageRemove]);

  const handleClick = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const imageToDisplay = previewUrl || currentImageUrl;

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Upload Area */}
      <div
        className={clsx(
          "relative cursor-pointer overflow-hidden transition-all duration-200",
          "border-2 border-dashed",
          sizeClasses[size],
          shapeClasses[shape],
          dragActive
            ? "border-[#b8944d] bg-[#b8944d]/10"
            : imageToDisplay
              ? "border-[#e7e5e4]"
              : "border-[#e7e5e4] hover:border-[#b8944d] hover:bg-[#fafaf9]",
          displayError && "border-red-400 bg-red-50"
        )}
        onClick={handleClick}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        {imageToDisplay ? (
          // Image Preview
          <div className="relative h-full w-full">
            <Image
              src={imageToDisplay}
              alt="Preview"
              fill
              className={clsx("object-cover", shapeClasses[shape])}
              sizes={`${size === "xl" ? "160px" : size === "lg" ? "128px" : size === "md" ? "96px" : "64px"}`}
            />

            {/* Uploading Overlay */}
            {isUploading && (
              <div
                className={clsx(
                  "absolute inset-0 flex flex-col items-center justify-center bg-black/60",
                  shapeClasses[shape]
                )}
              >
                <Loader2 className="h-8 w-8 animate-spin text-white" />
                {uploadProgress !== undefined && (
                  <span className="mt-2 text-sm font-medium text-white">
                    {uploadProgress}%
                  </span>
                )}
              </div>
            )}

            {/* Remove Button */}
            {!isUploading && onImageRemove && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemove();
                }}
                className={clsx(
                  "absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center",
                  "rounded-full bg-red-500 text-white shadow-md",
                  "transition-transform hover:scale-110",
                  shape === "circle" && "right-0 top-0"
                )}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}

            {/* Change Overlay */}
            {!isUploading && (
              <div
                className={clsx(
                  "absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity hover:opacity-100",
                  shapeClasses[shape]
                )}
              >
                <Camera className="h-8 w-8 text-white" />
              </div>
            )}
          </div>
        ) : (
          // Empty State
          <div className="flex h-full flex-col items-center justify-center gap-1 p-2">
            {isUploading ? (
              <Loader2 className="h-8 w-8 animate-spin text-[#b8944d]" />
            ) : (
              <>
                <Upload
                  className={clsx(
                    "text-[#b8944d] transition-colors",
                    size === "sm" ? "h-5 w-5" : "h-8 w-8"
                  )}
                />
                <span
                  className={clsx(
                    "text-center font-medium text-[#52525b]",
                    size === "sm" ? "text-[10px]" : "text-xs"
                  )}
                >
                  Upload
                </span>
              </>
            )}
          </div>
        )}

        {/* Hidden File Input */}
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={handleInputChange}
          className="hidden"
          disabled={isUploading}
        />
      </div>

      {/* Label */}
      {label && (
        <span className="text-sm font-semibold text-[#09090b]">{label}</span>
      )}

      {/* Helper Text */}
      {!displayError && helperText && (
        <span className="text-xs text-[#52525b]">{helperText}</span>
      )}

      {/* Error Message */}
      {displayError && (
        <span className="max-w-[200px] text-center text-xs text-red-500">
          {displayError}
        </span>
      )}
    </div>
  );
}

/**
 * Cover image upload variant for event covers with wide aspect ratio
 */
export function CoverImageUpload({
  currentImageUrl,
  onImageSelect,
  onImageRemove,
  isUploading = false,
  error,
}: Omit<ImageUploadProps, "shape" | "size" | "aspectRatio">) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const displayError = error || validationError;
  const imageToDisplay = previewUrl || currentImageUrl;

  const handleFile = useCallback(
    async (file: File) => {
      setValidationError(null);

      const validation = validateImageFile(file, MAX_COVER_SIZE);
      if (!validation.valid) {
        setValidationError(validation.error || "Invalid file");
        return;
      }

      try {
        const dataUrl = await fileToDataUrl(file);
        setPreviewUrl(dataUrl);
        onImageSelect(file);
      } catch (err) {
        setValidationError("Failed to preview image");
      }
    },
    [onImageSelect]
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        void handleFile(file);
      }
    },
    [handleFile]
  );

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);

      const file = e.dataTransfer.files?.[0];
      if (file) {
        void handleFile(file);
      }
    },
    [handleFile]
  );

  const handleRemove = useCallback(() => {
    setPreviewUrl(null);
    setValidationError(null);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
    onImageRemove?.();
  }, [onImageRemove]);

  const handleClick = useCallback(() => {
    inputRef.current?.click();
  }, []);

  return (
    <div className="w-full">
      {/* Upload Area */}
      <div
        className={clsx(
          "relative cursor-pointer overflow-hidden transition-all duration-200",
          "rounded-xl border-2 border-dashed",
          aspectRatioClasses.video,
          dragActive
            ? "border-[#b8944d] bg-[#b8944d]/10"
            : imageToDisplay
              ? "border-[#e7e5e4]"
              : "border-[#e7e5e4] hover:border-[#b8944d] hover:bg-[#fafaf9]",
          displayError && "border-red-400 bg-red-50"
        )}
        onClick={handleClick}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        {imageToDisplay ? (
          <div className="relative h-full w-full">
            <Image
              src={imageToDisplay}
              alt="Cover preview"
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 600px"
            />

            {/* Uploading Overlay */}
            {isUploading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center rounded-xl bg-black/60">
                <Loader2 className="h-10 w-10 animate-spin text-white" />
                <span className="mt-2 text-sm font-medium text-white">
                  Uploading...
                </span>
              </div>
            )}

            {/* Actions Overlay */}
            {!isUploading && (
              <div className="absolute inset-0 flex items-center justify-center gap-3 rounded-xl bg-black/40 opacity-0 transition-opacity hover:opacity-100">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleClick();
                  }}
                  className="flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-medium text-[#09090b] transition-transform hover:scale-105"
                >
                  <Camera className="h-4 w-4" />
                  Change
                </button>
                {onImageRemove && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemove();
                    }}
                    className="flex items-center gap-2 rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white transition-transform hover:scale-105"
                  >
                    <X className="h-4 w-4" />
                    Remove
                  </button>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 p-6">
            {isUploading ? (
              <Loader2 className="h-10 w-10 animate-spin text-[#b8944d]" />
            ) : (
              <>
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#fafaf9]">
                  <Upload className="h-8 w-8 text-[#b8944d]" />
                </div>
                <span className="font-semibold text-[#09090b]">
                  Upload cover image
                </span>
                <span className="text-sm text-[#52525b]">
                  Drag and drop or click to browse
                </span>
                <span className="text-xs text-[#52525b]">
                  JPG, PNG, WebP up to 5MB
                </span>
              </>
            )}
          </div>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={handleInputChange}
          className="hidden"
          disabled={isUploading}
        />
      </div>

      {/* Error Message */}
      {displayError && (
        <p className="mt-2 text-sm text-red-500">{displayError}</p>
      )}
    </div>
  );
}
