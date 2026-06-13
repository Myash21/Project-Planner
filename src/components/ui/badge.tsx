import type * as React from "react";

import { cn } from "@/lib/utils";

export function Badge({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      className={cn("micro-label inline-flex rounded-full border border-border bg-muted px-3 py-1 text-muted-foreground", className)}
      {...props}
    />
  );
}
