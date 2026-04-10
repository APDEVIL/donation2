"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { api } from "@/trpc/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  createDistributionEventSchema,
  type CreateDistributionEventInput,
} from "@/server/lib/validations";
import { getErrorMessage } from "@/lib/utils";

export function useCreateEventForm() {
  const router = useRouter();
  const utils  = api.useUtils();
  const [error, setError] = useState<string | null>(null);

  const form = useForm<CreateDistributionEventInput>({
    resolver: zodResolver(createDistributionEventSchema),
  });

  const create = api.distribution.createEvent.useMutation({
    onSuccess: (data) => {
      void utils.distribution.myEvents.invalidate();
      router.push(`/dashboard/events/${data?.id}`);
    },
    onError: (err) => {
      setError(getErrorMessage(err));
    },
  });

  function onSubmit(values: CreateDistributionEventInput) {
    setError(null);
    create.mutate(values);
  }

  return {
    form,
    error,
    isSubmitting: create.isPending,
    onSubmit:     form.handleSubmit(onSubmit),
  };
}