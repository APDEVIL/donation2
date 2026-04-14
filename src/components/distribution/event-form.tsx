"use client";

import { format } from "date-fns";
import { CalendarIcon, Loader2 } from "lucide-react";
import { useCreateEventForm } from "@/hooks/use-event-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Calendar } from "@/components/ui/calendar";
import { CITIES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { api } from "@/trpc/react";

export function EventForm() {
  const {
    form,
    error,
    isSubmitting,
    onSubmit,
  } = useCreateEventForm();

  // ✅ fetch ALL accepted donations across all donors (owner only)
  const { data: donations = [] } = api.donation.allDonations.useQuery(
    { limit: 50, offset: 0, status: "accepted" },
  );

  return (
    <Form {...form}>
      <form onSubmit={onSubmit} className="space-y-6">
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Link to donation */}
        <FormField
          control={form.control}
          name="donationId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Linked donation</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select an accepted donation" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {donations.length === 0 ? (
                    <SelectItem value="_none" disabled>
                      No accepted donations available
                    </SelectItem>
                  ) : (
                    donations.map((d) => (
                      <SelectItem key={d.id} value={d.id}>
                        {d.title}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
              <FormDescription>
                You can only create events for donations you have accepted
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Title */}
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Event title</FormLabel>
              <FormControl>
                <Input 
                  placeholder="e.g. Community lunch distribution — Koramangala" 
                  {...field} 
                  value={field.value ?? ""} // ✅ Fixes uncontrolled error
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
              <FormLabel>Description <span className="text-muted-foreground">(optional)</span></FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Details about the event, what to bring, who it's for..."
                  rows={3}
                  {...field}
                  value={field.value ?? ""} // ✅ Fixes uncontrolled error
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Scheduled at */}
        <FormField
          control={form.control}
          name="scheduledAt"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Date & time</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !field.value && "text-muted-foreground",
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {field.value ? format(field.value, "PPP") : "Pick a date"}
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={field.onChange}
                    disabled={(date) => date < new Date()}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Location + City */}
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="location"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Venue / address</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="e.g. Community hall, 5th Main" 
                    {...field} 
                    value={field.value ?? ""} // ✅ Fixes uncontrolled error
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="city"
            render={({ field }) => (
              <FormItem>
                <FormLabel>City</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select city" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {CITIES.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Max claims */}
        <FormField
          control={form.control}
          name="maxClaims"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Max claims <span className="text-muted-foreground">(optional)</span></FormLabel>
              <FormControl>
                <Input
                  type="number"
                  min="1"
                  placeholder="Leave empty for unlimited"
                  {...field}
                  value={field.value ?? ""} // ✅ Fixes uncontrolled error for empty number inputs
                  onChange={(e) =>
                    field.onChange(e.target.value ? parseInt(e.target.value) : undefined)
                  }
                />
              </FormControl>
              <FormDescription>Limit how many people can claim this event</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Create distribution event
        </Button>
      </form>
    </Form>
  );
}