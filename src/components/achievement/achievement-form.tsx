"use client";

import { Loader2 } from "lucide-react";
import { useCreateAchievementForm } from "@/hooks/use-achievement-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AchievementImageUpload } from "./achievement-image-upload";
import { Separator } from "@/components/ui/separator";

export function AchievementForm() {
  const {
    form,
    images,
    error,
    isSubmitting,
    onSubmit,
    addImage,
    removeImage,
    setPrimary,
    setCaption,
  } = useCreateAchievementForm();

  return (
    <Form {...form}>
      <form onSubmit={onSubmit} className="space-y-6">
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Title */}
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Title</FormLabel>
              <FormControl>
                <Input
                  placeholder="e.g. Served 500 meals at community event"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Description */}
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Story</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Tell the story behind this achievement — what happened, who was helped, how it felt..."
                  rows={5}
                  {...field}
                />
              </FormControl>
              <FormDescription>
                Share the impact. Your story inspires more donors.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <Separator />

        {/* Impact numbers */}
        <div>
          <p className="mb-4 text-sm font-medium">Impact numbers <span className="text-muted-foreground">(optional)</span></p>
          <div className="grid gap-4 sm:grid-cols-3">
            <FormField
              control={form.control}
              name="totalMealsServed"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Meals served</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min="1"
                      placeholder="e.g. 500"
                      {...field}
                      onChange={(e) =>
                        field.onChange(e.target.value ? parseInt(e.target.value) : undefined)
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="totalKgDistributed"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Kg distributed</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min="1"
                      placeholder="e.g. 200"
                      {...field}
                      onChange={(e) =>
                        field.onChange(e.target.value ? parseInt(e.target.value) : undefined)
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="peopleImpacted"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>People impacted</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min="1"
                      placeholder="e.g. 300"
                      {...field}
                      onChange={(e) =>
                        field.onChange(e.target.value ? parseInt(e.target.value) : undefined)
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        <Separator />

        {/* Images */}
        <div className="space-y-2">
          <p className="text-sm font-medium">Photos</p>
          <AchievementImageUpload
            images={images}
            onAdd={addImage}
            onRemove={removeImage}
            onSetPrimary={setPrimary}
            onSetCaption={setCaption}
          />
        </div>

        <Separator />

        {/* Publish toggle */}
        <FormField
          control={form.control}
          name="isPublished"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
              <div>
                <FormLabel>Publish immediately</FormLabel>
                <FormDescription>
                  Published achievements appear on the public gallery
                </FormDescription>
              </div>
              <FormControl>
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
            </FormItem>
          )}
        />

        <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Post achievement
        </Button>
      </form>
    </Form>
  );
}