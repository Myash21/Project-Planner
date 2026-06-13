import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { BriefSectionCard } from "./brief-section-card";

export function StarterPromptCard({ value, onChange, onCopy, copied }: { value: string; onChange: (value: string) => void; onCopy: () => void; copied: boolean }) {
  return (
    <BriefSectionCard eyebrow="handoff" title="Starter Prompt">
      <Textarea className="min-h-56 font-mono text-xs" value={value} onChange={(event) => onChange(event.target.value)} />
      <Button className="mt-4" variant="outline" onClick={onCopy}>{copied ? "Copied" : "Copy prompt"}</Button>
    </BriefSectionCard>
  );
}
