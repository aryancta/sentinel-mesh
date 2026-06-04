import { cn } from "@/lib/utils";

export function CodeBlock({
  children,
  className,
  label,
}: {
  children: React.ReactNode;
  className?: string;
  label?: string;
}) {
  return (
    <div className={cn("overflow-hidden rounded-lg border border-border bg-[hsl(222_47%_6%)]", className)}>
      {label ? (
        <div className="border-b border-border/60 px-3 py-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          {label}
        </div>
      ) : null}
      <pre className="scrollbar-thin overflow-x-auto p-3 text-xs leading-relaxed">
        <code className="font-mono text-emerald-200/90">{children}</code>
      </pre>
    </div>
  );
}
