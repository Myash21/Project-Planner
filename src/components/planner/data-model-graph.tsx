"use client";

import "@xyflow/react/dist/style.css";
import { Background, Controls, ReactFlow, type Edge, type Node } from "@xyflow/react";

import type { ProjectBrief } from "@/lib/planner-schema";

export function DataModelGraph({ entities }: { entities: ProjectBrief["dataModel"] }) {
  const nodes: Node[] = entities.map((entity, index) => ({
    id: entity.id,
    position: { x: (index % 2) * 260, y: Math.floor(index / 2) * 170 },
    data: { label: <div><strong>{entity.name}</strong><div className="mt-2 font-mono text-[10px] text-muted-foreground">{(entity.fields ?? []).slice(0, 4).map((field) => field.name).join(" / ")}</div></div> },
    className: "!rounded-2xl !border !border-accent/40 !bg-background/80 !p-3 !text-foreground !shadow-xl",
  }));
  const edges: Edge[] = entities.flatMap((entity) => (entity.relationships ?? []).map((relationship) => ({
    id: `${entity.id}-${relationship.targetEntityId}`,
    source: entity.id,
    target: relationship.targetEntityId,
    label: relationship.label ?? relationship.type,
    style: { stroke: "var(--accent)" },
  })));

  return (
    <div className="space-y-4">
      <div className="blueprint-surface h-80 overflow-hidden rounded-3xl border border-border">
        <ReactFlow nodes={nodes} edges={edges} fitView nodesDraggable={false} nodesConnectable={false} elementsSelectable={false} panOnDrag={false} zoomOnScroll={false}>
          <Background color="var(--accent)" gap={22} />
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>
      <div className="space-y-3 text-sm text-muted-foreground">
        {entities.map((entity) => <p key={entity.id}><span className="font-semibold text-foreground">{entity.name}:</span> {entity.description}</p>)}
      </div>
    </div>
  );
}
