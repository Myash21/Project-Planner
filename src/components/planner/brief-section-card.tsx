import type * as React from "react";

import { Card, CardContent, CardHeader } from "@/components/ui/card";

export function BriefSectionCard({ title, eyebrow, children }: { title: string; eyebrow: string; children: React.ReactNode }) {
  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <p className="micro-label text-accent">{eyebrow}</p>
        <h2 className="font-display text-2xl font-bold tracking-tight">{title}</h2>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}
