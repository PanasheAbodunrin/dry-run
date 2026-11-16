import { PaperBadge } from "@/components/ui";
import { SignInForm } from "./sign-in-form";

export default function SignInPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-5">
      <div className="flex w-full max-w-[380px] flex-col gap-5">
        <div className="mb-1 flex flex-col items-center text-center">
          <div className="mb-3.5 flex h-9 w-9 items-center justify-center rounded-md bg-accent">
            <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 16l5-6 4 3 7-9" />
            </svg>
          </div>
          <h1 className="flex items-center text-[22px] font-bold">
            Dry Run
            <PaperBadge />
          </h1>
          <p className="mt-1 text-[13px] text-text-secondary">Practise the trade before you make it.</p>
        </div>

        <SignInForm />

        <p className="text-center text-[13px] text-text-tertiary">Paper trading only — no real orders are ever placed.</p>
      </div>
    </div>
  );
}
