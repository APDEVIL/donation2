"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Loader2, CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { api } from "@/trpc/react";
import { updateDonationSchema, type UpdateDonationInput } from "@/server/lib/validations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Form, FormControl, FormField,
  FormItem, FormLabel, FormMessage,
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
import { CITIES, FOOD_CATEGORY_OPTIONS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { DonationWithImages } from "@/types";

interface EditDonationFormProps {
  donation: DonationWithImages;
}

export function EditDonationForm({ donation }: EditDonationFormProps) {
  const router = useRouter();
  const utils  = api.useUtils();
  const [error, setError] = useState<string | null>(null);

  const form = useForm<UpdateDonationInput>({
    resolver: zodResolver(updateDonationSchema),
    defaultValues: {
      id:             donation.id,
      title:          donation.title,
      description:    donation.description   ?? "",
      category:       donation.category,
      quantityKg:     donation.quantityKg,
      servings:       donation.servings      ?? undefined,
      pickupAddress:  donation.pickupAddress,
      pickupCity:     donation.pickupCity,
      expiresAt:      new Date(donation.expiresAt),
      isPerishable:   donation.isPerishable,
      notes:          donation.notes         ?? "",
    },
  });

  const update = api.donation.update.useMutation({
    onSuccess: () => {
      toast.success("Donation updated");
      void utils.donation.myDonations.invalidate();
      router.push(`/dashboard/donations/${donation.id}`);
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
            <FormLabel>Description</FormLabel>
            <FormControl><Textarea rows={3} {...field} /></FormControl>
            <FormMessage />
          </FormItem>
        )} />

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField control={form.control} name="category" render={({ field }) => (
            <FormItem>
              <FormLabel>Category</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                </FormControl>
                <SelectContent>
                  {FOOD_CATEGORY_OPTIONS.map(({ value, label }) => (
                    <SelectItem key={value} value={value}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )} />

          <FormField control={form.control} name="quantityKg" render={({ field }) => (
            <FormItem>
              <FormLabel>Quantity (kg)</FormLabel>
              <FormControl>
                <Input type="number" step="0.1" min="0.1" {...field}
                  onChange={(e) => field.onChange(parseFloat(e.target.value))} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField control={form.control} name="pickupAddress" render={({ field }) => (
            <FormItem>
              <FormLabel>Pickup address</FormLabel>
              <FormControl><Input {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />

          <FormField control={form.control} name="pickupCity" render={({ field }) => (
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

        <FormField control={form.control} name="expiresAt" render={({ field }) => (
          <FormItem>
            <FormLabel>Expiry date</FormLabel>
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

        <FormField control={form.control} name="notes" render={({ field }) => (
          <FormItem>
            <FormLabel>Notes</FormLabel>
            <FormControl><Textarea rows={2} {...field} /></FormControl>
            <FormMessage />
          </FormItem>
        )} />

        <FormField control={form.control} name="isPerishable" render={({ field }) => (
          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
            <FormLabel>Perishable</FormLabel>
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