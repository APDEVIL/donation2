"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { api } from "@/trpc/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  createAchievementSchema,
  type CreateAchievementInput,
} from "@/server/lib/validations";
import type { UploadedImage } from "@/types";
import { getErrorMessage } from "@/lib/utils";

type AchievementImage = UploadedImage & { caption?: string };

export function useCreateAchievementForm() {
  const router = useRouter();
  const utils  = api.useUtils();
  const [images, setImages] = useState<AchievementImage[]>([]);
  const [error,  setError]  = useState<string | null>(null);

  const form = useForm<CreateAchievementInput>({
    resolver:      zodResolver(createAchievementSchema) as any,
    defaultValues: { isPublished: true, images: [] },
  });

  const create = api.achievement.create.useMutation({
    onSuccess: (data) => {
      void utils.achievement.myAchievements.invalidate();
      router.push(`/dashboard/achievements`);
    },
    onError: (err) => {
      setError(getErrorMessage(err));
    },
  });

  function onSubmit(values: CreateAchievementInput) {
    setError(null);
    create.mutate({ ...values, images });
  }

  function addImage(img: AchievementImage) {
    setImages((prev) => {
      const updated = [...prev, img];
      if (updated.length === 1) updated[0]!.isPrimary = true;
      return updated;
    });
  }

  function removeImage(key: string) {
    setImages((prev) => {
      const updated = prev.filter((i) => i.key !== key);
      if (updated.length > 0 && !updated.some((i) => i.isPrimary)) {
        updated[0]!.isPrimary = true;
      }
      return updated;
    });
  }

  function setPrimary(key: string) {
    setImages((prev) =>
      prev.map((i) => ({ ...i, isPrimary: i.key === key })),
    );
  }

  function setCaption(key: string, caption: string) {
    setImages((prev) =>
      prev.map((i) => (i.key === key ? { ...i, caption } : i)),
    );
  }

  return {
    form,
    images,
    error,
    isSubmitting: create.isPending,
    onSubmit:     form.handleSubmit(onSubmit),
    addImage,
    removeImage,
    setPrimary,
    setCaption,
  };
}