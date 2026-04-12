"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { api } from "@/trpc/react";
import { updateAchievementSchema, type UpdateAchievementInput } from "@/server/lib/validations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Form, FormControl, FormDescription,
  FormField, FormItem, FormLabel, FormMessage,
} from "@/components/ui/form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import type { AchievementDetail } from "@/types";

interface EditAchievementFormProps {
  achievement: AchievementDetail;
}

export function EditAchievementForm({ achievement }: EditAchievementFormProps) {
  const router = useRouter();
  const utils  = api.useUtils();
  const [error, setError] = useState<string | null>(null);

  const form = useForm<UpdateAchievementInput>({
    resolver: zodResolver(updateAchievementSchema),
    defaultValues: {
      id:                  achievement.id,
      title:               achievement.title,
      description:         achievement.description,
      totalMealsServed:    achievement.totalMealsServed    ?? undefined,
      totalKgDistributed:  achievement.totalKgDistributed  ?? undefined,
      peopleImpacted:      achievement.peopleImpacted      ?? undefined,
      isPublished:         achievement.isPublished,
    },
  });

  const update = api.achievement.update.useMutation({
    onSuccess: () => {
      toast.success("Achievement updated");
      void utils.achievement.myAchievements.invalidate();
      router.push("/dashboard/achievements");
    },
    onError: (err) => setError(err.message),
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit((v) => { setError(null); update.mutate(v); })}
        className="space-y-6">
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <FormField control={form.control} name="title" render={({ field }) => (
          <FormItem>
            <FormLabel>Title</FormLabel>
            <FormControl><Input {...field} /></FormControl>
            <FormMessage />
          </FormItem>
        )} />

        <FormField control={form.control} name="description" render={({ field }) => (
          <FormItem>
            <FormLabel>Story</FormLabel>
            <FormControl><Textarea rows={6} {...field} /></FormControl>
            <FormMessage />
          </FormItem>
        )} />

        <Separator />

        <div className="grid gap-4 sm:grid-cols-3">
          <FormField control={form.control} name="totalMealsServed" render={({ field }) => (
            <FormItem>
              <FormLabel>Meals served</FormLabel>
              <FormControl>
                <Input type="number" min="1" placeholder="e.g. 500" {...field}
                  onChange={(e) =>
                    field.onChange(e.target.value ? parseInt(e.target.value) : undefined)
                  } />
              </FormControl>
              <FormMessage />
            </FormItem>
          )} />

          <FormField control={form.control} name="totalKgDistributed" render={({ field }) => (
            <FormItem>
              <FormLabel>Kg distributed</FormLabel>
              <FormControl>
                <Input type="number" min="1" placeholder="e.g. 200" {...field}
                  onChange={(e) =>
                    field.onChange(e.target.value ? parseInt(e.target.value) : undefined)
                  } />
              </FormControl>
              <FormMessage />
            </FormItem>
          )} />

          <FormField control={form.control} name="peopleImpacted" render={({ field }) => (
            <FormItem>
              <FormLabel>People impacted</FormLabel>
              <FormControl>
                <Input type="number" min="1" placeholder="e.g. 300" {...field}
                  onChange={(e) =>
                    field.onChange(e.target.value ? parseInt(e.target.value) : undefined)
                  } />
              </FormControl>
              <FormMessage />
            </FormItem>
          )} />
        </div>

        <Separator />

        <FormField control={form.control} name="isPublished" render={({ field }) => (
          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
            <div>
              <FormLabel>Published</FormLabel>
              <FormDescription>Visible on the public achievements gallery</FormDescription>
            </div>
            <FormControl>
              <Switch checked={field.value} onCheckedChange={field.onChange} />
            </FormControl>
          </FormItem>
        )} />

        <Button type="submit" className="w-full" size="lg"
          disabled={update.isPending || !form.formState.isDirty}>
          {update.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save changes
        </Button>
      </form>
    </Form>
  );
}