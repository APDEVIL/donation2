"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { api } from "@/trpc/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  createDonationSchema,
  type CreateDonationInput,
} from "@/server/lib/validations";
import type { UploadedImage } from "@/types";
import { getErrorMessage } from "@/lib/utils";

export function useCreateDonationForm() {
  const router = useRouter();
  const utils  = api.useUtils();
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [error,  setError]  = useState<string | null>(null);

  const form = useForm<CreateDonationInput>({
    resolver: zodResolver(createDonationSchema) as any,
    defaultValues: {
      title: "",
      description: "",
      pickupAddress: "",
      notes: "",
      isPerishable: true,
      images:       [],
    },
  });

  const create = api.donation.create.useMutation({
    onSuccess: (data) => {
      void utils.donation.myDonations.invalidate();
      
      // ✅ CORRECTED: Redirect owner to the DASHBOARD management view
      // This is where they will see the status dropdown and badges.
      router.push(`/dashboard/donations/${data?.id}`);
    },
    onError: (err) => {
      setError(getErrorMessage(err));
    },
  });

  function onSubmit(values: CreateDonationInput) {
    setError(null);
    create.mutate({ ...values, images });
  }

  function addImage(img: UploadedImage) {
    setImages((prev) => {
      const updated = [...prev, img];
      // first image is always primary
      if (updated.length === 1) updated[0]!.isPrimary = true;
      return updated;
    });
  }

  function removeImage(key: string) {
    setImages((prev) => {
      const updated = prev.filter((i) => i.key !== key);
      // re-assign primary to first if primary was removed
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

  return {
    form,
    images,
    error,
    isSubmitting: create.isPending,
    onSubmit: form.handleSubmit(onSubmit),
    addImage,
    removeImage,
    setPrimary,
  };
}