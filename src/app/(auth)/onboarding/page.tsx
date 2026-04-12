import { RolePicker } from "@/components/auth/role-picker";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Choose Your Role" };

export default function OnboardingPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 px-4">
      <div className="w-full max-w-2xl">
        <div className="mb-10 text-center">
          <h1 className="text-3xl font-bold tracking-tight">Welcome aboard</h1>
          <p className="mt-2 text-muted-foreground">
            Tell us how you want to participate
          </p>
        </div>
        <RolePicker />
      </div>
    </div>
  );
}