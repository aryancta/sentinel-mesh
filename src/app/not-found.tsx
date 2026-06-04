import Link from "next/link";
import { Logo } from "@/components/logo";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <Logo className="size-12" />
      <p className="mt-6 font-mono text-sm text-primary">404</p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight">
        That signal is off the mesh
      </h1>
      <p className="mt-2 max-w-sm text-muted-foreground">
        The page you were looking for does not exist. Head back to the console
        to keep watching the feed.
      </p>
      <div className="mt-6 flex gap-3">
        <Link href="/" className={cn(buttonVariants({ variant: "outline" }))}>
          Home
        </Link>
        <Link href="/dashboard" className={cn(buttonVariants())}>
          Open console
        </Link>
      </div>
    </div>
  );
}
