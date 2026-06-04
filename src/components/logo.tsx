import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={cn("size-7", className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sm-grad" x1="0" y1="0" x2="32" y2="32">
          <stop offset="0%" stopColor="hsl(168 84% 52%)" />
          <stop offset="100%" stopColor="hsl(199 89% 55%)" />
        </linearGradient>
      </defs>
      <path
        d="M16 2.5 27 7v8.2c0 6.8-4.5 12.2-11 14.3C9.5 27.4 5 22 5 15.2V7l11-4.5Z"
        stroke="url(#sm-grad)"
        strokeWidth="2"
        fill="hsl(168 84% 42% / 0.08)"
      />
      <circle cx="16" cy="14" r="3.2" fill="url(#sm-grad)" />
      <path
        d="M16 17.5v5"
        stroke="url(#sm-grad)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M10.5 11.5 13 13M21.5 11.5 19 13"
        stroke="url(#sm-grad)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
