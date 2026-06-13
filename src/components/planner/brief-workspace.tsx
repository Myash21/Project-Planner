"use client";

import type { ProjectBrief } from "@/lib/planner-schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { BriefSectionCard } from "./brief-section-card";
import { StarterPromptCard } from "./starter-prompt-card";

type PartialBrief = Partial<ProjectBrief>;

function updateList(values: string[] = [], index: number, value: string) {
  return values.map((item, itemIndex) => (itemIndex === index ? value : item));
}

function EditableList({ values = [], placeholder, onChange }: { values?: string[]; placeholder: string; onChange: (values: string[]) => void }) {
  return (
    <div className="space-y-2">
      {values.map((value, index) => (
        <div className="flex gap-2" key={`${placeholder}-${index}`}>
          <Input value={value ?? ""} placeholder={placeholder} onChange={(event) => onChange(updateList(values, index, event.target.value))} />
          <Button type="button" variant="outline" onClick={() => onChange(values.filter((_, itemIndex) => itemIndex !== index))}>Remove</Button>
        </div>
      ))}
      <Button type="button" variant="outline" onClick={() => onChange([...values, ""])}>Add</Button>
    </div>
  );
}

export function BriefWorkspace({ brief, setBrief, onCopy, copied }: { brief: PartialBrief; setBrief: (brief: PartialBrief) => void; onCopy: () => void; copied: boolean }) {
  const routes = brief.routes ?? [];
  const phases = brief.phases ?? [];
  const dataModel = brief.dataModel ?? [];

  return (
    <div className="space-y-6">
      <BriefSectionCard eyebrow="brief" title="App Summary">
        <Textarea value={brief.summary ?? ""} onChange={(event) => setBrief({ ...brief, summary: event.target.value })} />
      </BriefSectionCard>

      <BriefSectionCard eyebrow="audience" title="Target Users">
        <EditableList values={brief.targetUsers} placeholder="Target user" onChange={(targetUsers) => setBrief({ ...brief, targetUsers })} />
      </BriefSectionCard>

      <BriefSectionCard eyebrow="scope" title="Core Features">
        <EditableList values={brief.coreFeatures} placeholder="Core feature" onChange={(coreFeatures) => setBrief({ ...brief, coreFeatures })} />
      </BriefSectionCard>

      <BriefSectionCard eyebrow="stack" title="Recommended Tech Stack">
        <EditableList values={brief.techStack} placeholder="Tech stack item" onChange={(techStack) => setBrief({ ...brief, techStack })} />
      </BriefSectionCard>

      <BriefSectionCard eyebrow="routes" title="Pages and Routes">
        <div className="space-y-3">
          {routes.map((route, index) => (
            <div className="grid gap-2 rounded-2xl border border-border bg-background/25 p-3 md:grid-cols-[0.45fr_0.55fr_1fr_auto]" key={`${route.path}-${index}`}>
              <Input placeholder="/route" value={route.path ?? ""} onChange={(event) => setBrief({ ...brief, routes: routes.map((item, itemIndex) => itemIndex === index ? { ...item, path: event.target.value } : item) })} />
              <Input placeholder="Page name" value={route.name ?? ""} onChange={(event) => setBrief({ ...brief, routes: routes.map((item, itemIndex) => itemIndex === index ? { ...item, name: event.target.value } : item) })} />
              <Input placeholder="Purpose" value={route.purpose ?? ""} onChange={(event) => setBrief({ ...brief, routes: routes.map((item, itemIndex) => itemIndex === index ? { ...item, purpose: event.target.value } : item) })} />
              <Button type="button" variant="outline" onClick={() => setBrief({ ...brief, routes: routes.filter((_, itemIndex) => itemIndex !== index) })}>Remove</Button>
            </div>
          ))}
          <Button type="button" variant="outline" onClick={() => setBrief({ ...brief, routes: [...routes, { path: "/", name: "New page", purpose: "" }] })}>Add route</Button>
        </div>
      </BriefSectionCard>

      <BriefSectionCard eyebrow="model" title="Conceptual Data Model">
        <div className="space-y-3">
          {dataModel.map((entity, entityIndex) => (
            <div className="space-y-3 rounded-2xl border border-border bg-background/25 p-3" key={`${entity.id}-${entityIndex}`}>
              <div className="grid gap-2 md:grid-cols-[0.5fr_0.5fr_1fr_auto]">
                <Input placeholder="id" value={entity.id ?? ""} onChange={(event) => setBrief({ ...brief, dataModel: dataModel.map((item, itemIndex) => itemIndex === entityIndex ? { ...item, id: event.target.value } : item) })} />
                <Input placeholder="Name" value={entity.name ?? ""} onChange={(event) => setBrief({ ...brief, dataModel: dataModel.map((item, itemIndex) => itemIndex === entityIndex ? { ...item, name: event.target.value } : item) })} />
                <Input placeholder="Description" value={entity.description ?? ""} onChange={(event) => setBrief({ ...brief, dataModel: dataModel.map((item, itemIndex) => itemIndex === entityIndex ? { ...item, description: event.target.value } : item) })} />
                <Button type="button" variant="outline" onClick={() => setBrief({ ...brief, dataModel: dataModel.filter((_, itemIndex) => itemIndex !== entityIndex) })}>Remove</Button>
              </div>
              <EditableList values={entity.fields?.map((field) => `${field.name}: ${field.type}${field.required ? " required" : ""}${field.primary ? " primary" : ""}`)} placeholder="field: type" onChange={(fields) => setBrief({ ...brief, dataModel: dataModel.map((item, itemIndex) => itemIndex === entityIndex ? { ...item, fields: fields.map((field) => ({ name: field.split(":")[0]?.trim() || "field", type: field.split(":").slice(1).join(":").trim() || "string", required: field.includes("required"), primary: field.includes("primary") })) } : item) })} />
              <EditableList values={entity.relationships?.map((relationship) => `${relationship.targetEntityId} | ${relationship.type} | ${relationship.label ?? ""}`)} placeholder="target | one-to-many | label" onChange={(relationships) => setBrief({ ...brief, dataModel: dataModel.map((item, itemIndex) => itemIndex === entityIndex ? { ...item, relationships: relationships.map((relationship) => { const [targetEntityId = "entity", type = "one-to-many", label = ""] = relationship.split("|").map((part) => part.trim()); return { targetEntityId, type: type === "one-to-one" || type === "many-to-many" ? type : "one-to-many", label }; }) } : item) })} />
            </div>
          ))}
          <Button type="button" variant="outline" onClick={() => setBrief({ ...brief, dataModel: [...dataModel, { id: "entity", name: "Entity", description: "", fields: [], relationships: [] }] })}>Add entity</Button>
        </div>
      </BriefSectionCard>

      <BriefSectionCard eyebrow="phases" title="Build Phases">
        <div className="space-y-3">
          {phases.map((phase, index) => (
            <div className="rounded-2xl border border-border bg-background/25 p-3" key={`${phase.name}-${index}`}>
              <div className="mb-2 grid gap-2 md:grid-cols-[0.6fr_1fr_auto]">
                <Input placeholder="Phase name" value={phase.name ?? ""} onChange={(event) => setBrief({ ...brief, phases: phases.map((item, itemIndex) => itemIndex === index ? { ...item, name: event.target.value } : item) })} />
                <Input placeholder="Goal" value={phase.goal ?? ""} onChange={(event) => setBrief({ ...brief, phases: phases.map((item, itemIndex) => itemIndex === index ? { ...item, goal: event.target.value } : item) })} />
                <Button type="button" variant="outline" onClick={() => setBrief({ ...brief, phases: phases.filter((_, itemIndex) => itemIndex !== index) })}>Remove</Button>
              </div>
              <EditableList values={phase.tasks} placeholder="Task" onChange={(tasks) => setBrief({ ...brief, phases: phases.map((item, itemIndex) => itemIndex === index ? { ...item, tasks } : item) })} />
            </div>
          ))}
          <Button type="button" variant="outline" onClick={() => setBrief({ ...brief, phases: [...phases, { name: "New phase", goal: "", tasks: [] }] })}>Add phase</Button>
        </div>
      </BriefSectionCard>

      <BriefSectionCard eyebrow="risk" title="Risks and Edge Cases">
        <EditableList values={brief.risks} placeholder="Risk or edge case" onChange={(risks) => setBrief({ ...brief, risks })} />
      </BriefSectionCard>

      <StarterPromptCard value={brief.starterPrompt ?? ""} onChange={(starterPrompt) => setBrief({ ...brief, starterPrompt })} onCopy={onCopy} copied={copied} />
    </div>
  );
}
