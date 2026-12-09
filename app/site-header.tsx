import Link from "next/link";

import { ThemeToggle } from "@/components/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { LogoutButton } from "@/features/auth";
import { getCurrentClaims } from "@/lib/supabase/server";

export async function SiteHeader() {
  const claims = await getCurrentClaims();

  return (
    <header className="mx-auto flex w-full max-w-190 items-center justify-between gap-3 px-4 pt-5">
      <Link href="/" className="flex items-center gap-2 text-[15px] font-semibold">
        <span className="grid size-6.5 place-items-center rounded-md bg-primary font-mono text-[13px] font-bold text-primary-foreground">
          M↓
        </span>
        URL to Markdown
      </Link>
      <nav aria-label="계정" className="flex items-center gap-1">
        {claims ? (
          <>
            <Link href="/settings" className={buttonVariants({ variant: "ghost", size: "sm" })}>
              설정
            </Link>
            <LogoutButton />
          </>
        ) : (
          <Link href="/auth/login" className={buttonVariants({ variant: "ghost", size: "sm" })}>
            로그인
          </Link>
        )}
        <ThemeToggle />
      </nav>
    </header>
  );
}
