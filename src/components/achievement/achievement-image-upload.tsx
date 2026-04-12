"use client";

import { useState } from "react";
import Image from "next/image";
import { toast } from "sonner";
import { X, Star, Loader2, ImagePlus, Pencil } from "lucide-react";
import { useUploadThing } from "@/lib/uploadthing";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { MAX_ACHIEVEMENT_IMAGES } from "@/lib/constants";

type AchievementImage = {
  url:       string;
  key:       string;
  isPrimary: boolean;
  caption?:  string;
};

interface AchievementImageUploadProps {
  images:       AchievementImage[];
  onAdd:        (img: AchievementImage) => void;
  onRemove:     (key: string) => void;
  onSetPrimary: (key: string) => void;
  onSetCaption: (key: string, caption: string) => void;
}

export function AchievementImageUpload({
  images,
  onAdd,
  onRemove,
  onSetPrimary,
  onSetCaption,
}: AchievementImageUploadProps) {
  const [uploading,     setUploading]     = useState(false);
  const [captionEdit,   setCaptionEdit]   = useState<string | null>(null);

  const { startUpload } = useUploadThing("achievementImages", {
    onClientUploadComplete: (res) => {
      res?.forEach((file) => {
        onAdd({
          url:       file.url,
          key:       file.key,
          isPrimary: images.length === 0,
          caption:   undefined,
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

    const remaining = MAX_ACHIEVEMENT_IMAGES - images.length;
    if (remaining <= 0) {
      toast.error(`Maximum ${MAX_ACHIEVEMENT_IMAGES} images allowed`);
      return;
    }
    setUploading(true);
    await startUpload(files.slice(0, remaining));
    e.target.value = "";
  }

  return (
    <div className="space-y-4">
      {/* Uploaded images grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {images.map((img) => (
            <div key={img.key} className="group space-y-1.5">
              {/* Image tile */}
              <div className="relative aspect-square overflow-hidden rounded-lg border bg-muted">
                <Image
                  src={img.url}
                  alt="Achievement image"
                  fill
                  className="object-cover"
                />

                {/* Primary star */}
                <button
                  type="button"
                  onClick={() => onSetPrimary(img.key)}
                  className={cn(
                    "absolute left-1.5 top-1.5 rounded-full p-0.5 transition-opacity",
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
                  className="absolute right-1.5 top-1.5 rounded-full bg-black/50 p-0.5 text-white opacity-0 transition-opacity group-hover:opacity-100 hover:bg-black/70"
                >
                  <X className="h-3.5 w-3.5" />
                </button>

                {img.isPrimary && (
                  <div className="absolute bottom-0 left-0 right-0 bg-black/50 py-0.5 text-center text-xs text-white">
                    Primary
                  </div>
                )}
              </div>

              {/* Caption */}
              {captionEdit === img.key ? (
                <Input
                  autoFocus
                  placeholder="Add caption..."
                  defaultValue={img.caption ?? ""}
                  className="h-7 text-xs"
                  onBlur={(e) => {
                    onSetCaption(img.key, e.target.value);
                    setCaptionEdit(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      onSetCaption(img.key, e.currentTarget.value);
                      setCaptionEdit(null);
                    }
                    if (e.key === "Escape") setCaptionEdit(null);
                  }}
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setCaptionEdit(img.key)}
                  className="flex w-full items-center gap-1 text-left text-xs text-muted-foreground hover:text-foreground"
                >
                  <Pencil className="h-3 w-3 shrink-0" />
                  <span className="truncate">
                    {img.caption ? img.caption : "Add caption"}
                  </span>
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Upload zone */}
      {images.length < MAX_ACHIEVEMENT_IMAGES && (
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
              <p className="text-sm text-muted-foreground">Click to upload images</p>
              <p className="text-xs text-muted-foreground">
                {images.length}/{MAX_ACHIEVEMENT_IMAGES} · PNG, JPG up to 8MB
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