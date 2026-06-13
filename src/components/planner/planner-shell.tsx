"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import type { ProjectBrief } from "@/lib/planner-schema";
import { BriefWorkspace } from "./brief-workspace";
import { DataModelGraph } from "./data-model-graph";
import { IdeaPanel } from "./idea-panel";

type PartialBrief = Partial<ProjectBrief>;

function mergeBrief(current: PartialBrief | null, incoming: PartialBrief): PartialBrief {
  return { ...(current ?? {}), ...incoming };
}

export function PlannerShell() {
  const [idea, setIdea] = useState("AI project planner that turns rough app ideas into tutorial-sized build briefs");
  const [brief, setBrief] = useState<PartialBrief | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();
  const [copied, setCopied] = useState(false);

  async function generatePlan() {
    setLoading(true);
    setError(undefined);
    setCopied(false);

    try {
      const response = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idea }),
      });
      if (!response.ok) {
        const text = await response.text();
        try {
          const data = JSON.parse(text);
          throw new Error(data.error ?? "Unable to generate a plan.");
        } catch {
          throw new Error(text || "Unable to generate a plan.");
        }
      }

      if (!response.body) throw new Error("Plan stream was not available.");

      setBrief({});
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.trim()) continue;
          let event: { type?: string; brief?: PartialBrief; error?: string };
          try {
            event = JSON.parse(line);
          } catch {
            throw new Error("Plan stream returned an invalid event.");
          }
          if (event.type === "partial" && event.brief) setBrief((current) => mergeBrief(current, event.brief!));
          if (event.type === "error") throw new Error(event.error ?? "Unable to generate a plan.");
        }
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to generate a plan.");
    } finally {
      setLoading(false);
    }
  }

  async function copyPrompt() {
    if (!brief) return;
    await navigator.clipboard.writeText(brief.starterPrompt ?? "");
    setCopied(true);
  }

  return (
    <main className="planner-bg min-h-screen flex-1 overflow-hidden">
      <div className="container mx-auto max-w-[1500px] px-4 py-8 lg:py-12">
        <header className="glass-panel mb-6 rounded-[2rem] p-6 lg:p-8">
          <div className="mb-4 flex flex-wrap gap-2"><Badge>Founder war-room</Badge><Badge>Local state only</Badge></div>
          <h1 className="max-w-4xl font-display text-5xl font-black leading-none tracking-tight lg:text-7xl">AI Project Planner</h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-muted-foreground">Turn a rough product idea into an editable brief, route map, conceptual data model, build phases, and a copyable coding-agent starter prompt.</p>
        </header>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.35fr)]">
          <aside className="space-y-6 lg:sticky lg:top-6 lg:self-start">
            <IdeaPanel idea={idea} setIdea={setIdea} loading={loading} error={error} onGenerate={generatePlan} />
            {brief?.dataModel ? <DataModelGraph entities={brief.dataModel} /> : <div className="blueprint-surface rounded-3xl border border-border p-6 text-sm text-muted-foreground">Generate a brief to see the read-only conceptual data model graph.</div>}
          </aside>

          <section>
            {brief ? (
              <BriefWorkspace brief={brief} setBrief={setBrief} onCopy={copyPrompt} copied={copied} />
            ) : (
              <div className="paper-card rounded-3xl p-8">
                <p className="micro-label text-accent">empty desk</p>
                <h2 className="mt-3 font-display text-3xl font-bold tracking-tight">Start with a messy idea.</h2>
                <p className="mt-3 max-w-xl leading-7 text-muted-foreground">The generated workspace stays editable in local state only. No auth, database, persistence, or payments are added.</p>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
