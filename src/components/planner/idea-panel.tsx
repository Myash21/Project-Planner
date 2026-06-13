import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const examples = ["AI meal planner for busy parents", "Local event finder for students", "Habit tracker for remote teams"];

export function IdeaPanel({ idea, setIdea, loading, error, onGenerate }: { idea: string; setIdea: (value: string) => void; loading: boolean; error?: string; onGenerate: () => void }) {
  return (
    <section className="glass-panel rounded-3xl p-5">
      <div className="mb-4 flex flex-wrap gap-2"><Badge>OpenRouter</Badge><Badge>Streaming</Badge></div>
      <label className="micro-label mb-2 block text-accent" htmlFor="idea">Rough Idea</label>
      <Textarea id="idea" value={idea} onChange={(event) => setIdea(event.target.value)} placeholder="Describe the app you want to plan..." />
      <div className="mt-4 flex flex-wrap gap-2">
        {examples.map((example) => <button key={example} className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground hover:bg-muted" onClick={() => setIdea(example)}>{example}</button>)}
      </div>
      {error ? <p className="mt-4 text-sm text-destructive">{error}</p> : null}
      <Button className="mt-5 w-full" onClick={onGenerate} disabled={loading}>{loading ? "Generating..." : "Generate project brief"}</Button>
    </section>
  );
}
