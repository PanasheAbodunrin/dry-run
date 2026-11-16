"use client";

import { useState } from "react";
import Link from "next/link";
import { Card, TextInput, Button, Field, Skeleton } from "@/components/ui";
import { IconMail, IconAlert } from "@/components/icons";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/client";

type Status = "idle" | "sending" | "sent" | "error";

const live = isSupabaseConfigured();

export function SignInForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function send() {
    if (!email) return;
    setStatus("sending");

    if (!live) {
      // No Supabase project configured — fall back to the same mock flow
      // every other screen in the app uses when its backend isn't wired up.
      setTimeout(() => setStatus(Math.random() > 0.15 ? "sent" : "error"), 900);
      return;
    }

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/confirm` },
    });

    if (error) {
      setErrorMessage(error.message);
      setStatus("error");
      return;
    }
    setStatus("sent");
  }

  return (
    <Card className="p-6">
      {status === "idle" && (
        <>
          <Field label="Email address">
            <TextInput type="email" placeholder="you@domain.com" value={email} onChange={(e) => setEmail(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} />
          </Field>
          <Button variant="primary" size="lg" block className="mt-4" onClick={send} disabled={!email}>
            Send magic link
          </Button>
          <p className="mt-3 text-center text-[13px] text-text-tertiary">No password needed. We&rsquo;ll email you a one-time sign-in link.</p>
        </>
      )}

      {status === "sending" && (
        <div className="flex flex-col gap-3.5">
          <Skeleton className="h-4 w-2/5" />
          <Skeleton className="h-10" />
          <Skeleton className="h-11 rounded-md" />
        </div>
      )}

      {status === "sent" && (
        <div className="text-center">
          <IconMail className="mx-auto mb-2.5 h-10 w-10 text-accent" />
          <h3 className="text-[17px] font-semibold">Check your inbox</h3>
          <p className="mt-1.5 text-[13px] text-text-secondary">
            We sent a sign-in link to <b className="text-text-primary">{email}</b>. It expires in 15 minutes.
          </p>
          <Button variant="ghost" className="mt-4" onClick={() => setStatus("idle")}>
            Use a different email
          </Button>
        </div>
      )}

      {status === "error" && (
        <div className="text-center">
          <IconAlert className="mx-auto mb-2.5 h-9 w-9 text-loss" />
          <h3 className="text-[15px] font-semibold">Couldn&rsquo;t send that link</h3>
          <p className="mt-1.5 text-[13px] text-text-secondary">{errorMessage ?? "The mail relay timed out. Check the address and try again."}</p>
          <Button variant="primary" className="mt-4" onClick={send}>
            Try again
          </Button>
        </div>
      )}

      {status === "sent" && !live && (
        <p className="mt-5 text-center text-[13px] text-text-tertiary">
          <Link href="/dashboard" className="font-semibold text-accent">
            Continue to dashboard →
          </Link>
        </p>
      )}
    </Card>
  );
}
