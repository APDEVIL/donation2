"use client";

import { useState } from "react";
import Image from "next/image";
import { toast } from "sonner";
import { X, Star, Loader2, ImagePlus } from "lucide-react";
import { useUploadThing } from "@/lib/uploadthing";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { UploadedImage } from "@/types";
import { MAX_DONATION_IMAGES } from "@/lib/constants";

interface DonationImageUploadProps {
  images:      UploadedImage[];
  onAdd:       (img: UploadedImage) => void;
  onRemove:    (key: string) => void;
  onSetPrimary:(key: string) => void;
}

export function DonationImageUpload({
  images,
  onAdd,
  onRemove,
  onSetPrimary,
}: DonationImageUploadProps) {
  const [uploading, setUploading] = useState(false);

  const { startUpload } = useUploadThing("donationImages", {
    onClientUploadComplete: (res) => {
      res?.forEach((file) => {
        onAdd({
          url:       file.ufsUrl, // Changed from file.url
          key:       file.key,
          isPrimary: images.length === 0,
        });
      });
      setUploading(false);
      toast.success(`${res?.length} image${res?.length === 1 ? "" : "s"} uploaded`);
    },
    onUploadError: (err) => {
      toast.error(err.message ?? "Upload failed");
      setUploading(false);
    },
  });

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    const remaining = MAX_DONATION_IMAGES - images.length;
    if (remaining <= 0) {
      toast.error(`Maximum ${MAX_DONATION_IMAGES} images allowed`);
      return;
    }

    setUploading(true);
    await startUpload(files.slice(0, remaining));
    e.target.value = "";
  }

  return (
    <div className="space-y-3">
      {/* Uploaded images */}
      {images.length > 0 && (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
          {images.map((img) => (
            <div key={img.key} className="group relative aspect-square overflow-hidden rounded-lg border bg-muted">
              <Image src={img.url} alt="Donation image" fill className="object-cover" />

              {/* Primary star */}
              <button
                type="button"
                onClick={() => onSetPrimary(img.key)}
                className={cn(
                  "absolute left-1 top-1 rounded-full p-0.5 transition-opacity",
                  img.isPrimary
                    ? "opacity-100 text-yellow-400"
                    : "opacity-0 group-hover:opacity-100 text-white/70 hover:text-yellow-400",
                )}
                title={img.isPrimary ? "Primary image" : "Set as primary"}
              >
                <Star className={cn("h-4 w-4", img.isPrimary && "fill-yellow-400")} />
              </button>

              {/* Remove */}
              <button
                type="button"
                onClick={() => onRemove(img.key)}
                className="absolute right-1 top-1 rounded-full bg-black/50 p-0.5 text-white opacity-0 transition-opacity group-hover:opacity-100 hover:bg-black/70"
              >
                <X className="h-3.5 w-3.5" />
              </button>

              {img.isPrimary && (
                <div className="absolute bottom-0 left-0 right-0 bg-black/50 py-0.5 text-center text-xs text-white">
                  Primary
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Upload button */}
      {images.length < MAX_DONATION_IMAGES && (
        <label className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-6 transition-colors hover:border-primary/60 hover:bg-primary/5",
          uploading && "pointer-events-none opacity-60",
        )}>
          {uploading ? (
            <>
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Uploading...</p>
            </>
          ) : (
            <>
              <ImagePlus className="h-6 w-6 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                Click to upload images
              </p>
              <p className="text-xs text-muted-foreground">
                {images.length}/{MAX_DONATION_IMAGES} · PNG, JPG up to 4MB
              </p>
            </>
          )}
          <input
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={handleFileChange}
            disabled={uploading}
          />
        </label>
      )}
    </div>
  );
}