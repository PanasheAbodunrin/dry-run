import { Card, CardHeader, Chip, Button } from "@/components/ui";
import { signOutAction } from "@/lib/actions";

export function AccountCard({ email, live }: { email: string | null; live: boolean }) {
  return (
    <Card className="p-5">
      <CardHeader title="Account" action={<Chip tone={live ? "filled" : "cancelled"}>{live ? "Signed in" : "Demo mode"}</Chip>} />
      {live ? (
        <>
          <div className="flex justify-between text-[13px]">
            <span className="text-text-secondary">Email</span>
            <span className="font-mono tabular">{email}</span>
          </div>
          <form action={signOutAction} className="mt-4">
            <Button variant="secondary" size="sm">Sign out</Button>
          </form>
        </>
      ) : (
        <p className="text-[13px] text-text-secondary">
          No Supabase project connected — sign-in runs on a mock flow and the journal uses built-in sample entries. Add{" "}
          <code className="rounded bg-surface-3 px-1 py-0.5 text-[12px]">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
          <code className="rounded bg-surface-3 px-1 py-0.5 text-[12px]">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to .env.local to turn on real accounts.
        </p>
      )}
    </Card>
  );
}
