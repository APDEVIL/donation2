"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Loader2, CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { api } from "@/trpc/react";
import { updateDistributionEventSchema, type UpdateDistributionEventInput } from "@/server/lib/validations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form, FormControl, FormDescription,
  FormField, FormItem, FormLabel, FormMessage,
} from "@/components/ui/form";
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Popover, PopoverContent, PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CITIES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { distributionEvent } from "@/server/db/schema";

interface EditEventFormProps {
  event: typeof distributionEvent.$inferSelect;
}

export function EditEventForm({ event }: EditEventFormProps) {
  const router = useRouter();
  const utils  = api.useUtils();
  const [error, setError] = useState<string | null>(null);

  const form = useForm<UpdateDistributionEventInput>({
    resolver: zodResolver(updateDistributionEventSchema),
    defaultValues: {
      id:          event.id,
      title:       event.title,
      description: event.description ?? "",
      scheduledAt: new Date(event.scheduledAt),
      location:    event.location,
      city:        event.city,
      maxClaims:   event.maxClaims ?? undefined,
    },
  });

  const update = api.distribution.updateEvent.useMutation({
    onSuccess: () => {
      toast.success("Event updated");
      void utils.distribution.myEvents.invalidate();
      router.push(`/dashboard/events/${event.id}`);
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
            <FormLabel>Event title</FormLabel>
            <FormControl><Input {...field} /></FormControl>
            <FormMessage />
          </FormItem>
        )} />

        <FormField control={form.control} name="description" render={({ field }) => (
          <FormItem>
            <FormLabel>Description</FormLabel>
            <FormControl><Textarea rows={3} {...field} /></FormControl>
            <FormMessage />
          </FormItem>
        )} />

        <FormField control={form.control} name="scheduledAt" render={({ field }) => (
          <FormItem>
            <FormLabel>Date & time</FormLabel>
            <Popover>
              <PopoverTrigger asChild>
                <FormControl>
                  <Button variant="outline"
                    className={cn("w-full justify-start text-left font-normal",
                      !field.value && "text-muted-foreground")}>
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {field.value ? format(field.value, "PPP") : "Pick a date"}
                  </Button>
                </FormControl>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar mode="single" selected={field.value}
                  onSelect={field.onChange}
                  disabled={(d) => d < new Date()} initialFocus />
              </PopoverContent>
            </Popover>
            <FormMessage />
          </FormItem>
        )} />

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField control={form.control} name="location" render={({ field }) => (
            <FormItem>
              <FormLabel>Venue / address</FormLabel>
              <FormControl><Input {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />

          <FormField control={form.control} name="city" render={({ field }) => (
            <FormItem>
              <FormLabel>City</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                </FormControl>
                <SelectContent>
                  {CITIES.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )} />
        </div>

        <FormField control={form.control} name="maxClaims" render={({ field }) => (
          <FormItem>
            <FormLabel>Max claims</FormLabel>
            <FormControl>
              <Input type="number" min="1" placeholder="Leave empty for unlimited"
                {...field}
                onChange={(e) =>
                  field.onChange(e.target.value ? parseInt(e.target.value) : undefined)
                } />
            </FormControl>
            <FormDescription>Leave empty to allow unlimited claims</FormDescription>
            <FormMessage />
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