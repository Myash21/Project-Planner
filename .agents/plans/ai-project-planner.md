# AI Project Planner Implementation Plan

## Goal

Build a lightweight AI Project Planner tutorial app. A user enters a rough app idea, then the app generates an editable project brief with:

- App summary
- Target users
- Core features
- Recommended tech stack
- Pages/routes
- Possible data model
- Build phases
- Risks/edge cases
- Final copyable starter prompt for a coding agent

Scope stays intentionally small:

- No auth
- No database
- No payments
- Next.js App Router
- Tailwind CSS
- shadcn-style UI primitives
- AI SDK with OpenRouter
- Non-streaming AI response
- Read-only data model graph

## Confirmed Product Decisions

- Use real AI immediately in the first demo.
- Generate the AI response all at once instead of streaming.
- Use environment variables for OpenRouter configuration.
- Keep the graph read-only.
- Keep generated and edited data in local React state only.

Required environment variables:

```env
OPENROUTER_API_KEY=...
OPENROUTER_MODEL=...
```

## Architecture

Use a single-page planner workspace with one server-side AI route.

### Routes

- `/`
  - Main planner UI.
  - Implemented by `src/app/page.tsx`.
  - Server Component wrapper that renders a client planner shell.

- `/api/plan`
  - AI generation endpoint.
  - Implemented by `src/app/api/plan/route.ts`.
  - Validates input.
  - Requires `OPENROUTER_API_KEY` and `OPENROUTER_MODEL`.
  - Calls AI SDK with OpenRouter.
  - Returns one structured JSON response.

## Proposed File Structure

```txt
src/
  app/
    api/
      plan/
        route.ts
    globals.css
    layout.tsx
    page.tsx

  components/
    planner/
      brief-section-card.tsx
      brief-workspace.tsx
      data-model-graph.tsx
      idea-panel.tsx
      planner-shell.tsx
      starter-prompt-card.tsx
    ui/
      badge.tsx
      button.tsx
      card.tsx
      input.tsx
      textarea.tsx

  lib/
    planner-prompt.ts
    planner-schema.ts
    utils.ts
```

## Dependencies

Install when implementation begins:

```bash
npm install ai zod @openrouter/ai-sdk-provider @xyflow/react lucide-react clsx tailwind-merge class-variance-authority
```

`@ai-sdk/react` is not required for the initial version because generation uses a plain client `fetch` call and does not stream.

## Data Model

Use Zod schemas in `src/lib/planner-schema.ts` and infer TypeScript types from them.

Recommended response shape:

```ts
type ProjectBrief = {
  summary: string;
  targetUsers: string[];
  coreFeatures: string[];
  techStack: string[];
  routes: {
    path: string;
    name: string;
    purpose: string;
  }[];
  dataModel: {
    id: string;
    name: string;
    description: string;
    fields: {
      name: string;
      type: string;
      required: boolean;
      primary?: boolean;
    }[];
    relationships: {
      targetEntityId: string;
      type: "one-to-one" | "one-to-many" | "many-to-many";
      label?: string;
    }[];
  }[];
  phases: {
    name: string;
    goal: string;
    tasks: string[];
  }[];
  risks: string[];
  starterPrompt: string;
};
```

API request:

```ts
type PlanRequest = {
  idea: string;
};
```

API response:

```ts
type PlanResponse = {
  brief: ProjectBrief;
};
```

## AI Route Plan

`src/app/api/plan/route.ts` should:

- Parse JSON body.
- Validate `{ idea }` with Zod.
- Return `400` for invalid input.
- Return a clear server error if required env vars are missing.
- Use AI SDK with OpenRouter.
- Generate a non-streaming structured object matching `ProjectBrief`.
- Return `{ brief }` as JSON.

Prompt requirements:

- Convert a rough app idea into a practical tutorial-sized project brief.
- Keep scope small.
- Do not introduce auth, database, or payments into the initial build.
- Prefer Next.js, Tailwind, shadcn/ui, AI SDK, and OpenRouter.
- Include a lightweight conceptual data model even though the app has no real database.
- Include build phases suitable for a coding tutorial.
- Include realistic risks and edge cases.
- Generate a final starter prompt that can be copied into a coding agent.

## Client Data Flow

1. User enters a rough app idea in the left rail.
2. `PlannerShell` posts `{ idea }` to `/api/plan`.
3. API returns `{ brief }`.
4. `PlannerShell` stores `brief` in local React state.
5. User edits fields and lists directly in the generated brief.
6. Read-only graph derives from `brief.dataModel`.
7. Starter prompt remains copyable and should reflect edited state where practical.
8. No persistence is added.

## UI Plan

Follow `DESIGN.md`: dark-first founder war-room / blueprint desk.

### Layout

- Full-screen planning surface using `.planner-bg`.
- Header with editorial title, concise description, and model/status badges.
- Desktop grid:
  - Sticky left rail for idea input, generation controls, status, and graph.
  - Wider right workspace for editable brief sections.
- Mobile:
  - Single column.
  - No sticky rail.
  - Graph appears below generation controls or collapses visually behind the textual entity list.

### Components

- `PlannerShell`
  - Client component.
  - Owns idea input, loading state, error state, generated brief, edits, and copy actions.

- `IdeaPanel`
  - Textarea for rough idea.
  - Example idea chips.
  - Primary “Generate project brief” button.
  - Provider/model metadata.

- `BriefWorkspace`
  - Renders editable cards for all generated sections.

- `BriefSectionCard`
  - Reusable visual wrapper using `paper-card` styling.

- `DataModelGraph`
  - Read-only React Flow graph.
  - Nodes represent entities.
  - Edges represent relationships.
  - Includes text fallback for accessibility.

- `StarterPromptCard`
  - Shows final starter prompt.
  - Includes copy button.

## Design System Work

Update `src/app/globals.css` to include:

- Semantic color tokens from `DESIGN.md`.
- Tailwind v4 `@theme inline` mappings.
- `.planner-bg`
- `.glass-panel`
- `.paper-card`
- `.blueprint-surface`
- `.command-strip`
- `.micro-label`

Update `src/app/layout.tsx` to use:

- IBM Plex Sans for UI/body.
- Fraunces for display headings.
- IBM Plex Mono for technical labels/code.

## Graph Plan

Use `@xyflow/react`.

- Graph is read-only.
- Disable connection creation and node dragging if appropriate.
- Use custom styled nodes if the implementation remains simple enough.
- Use teal edges and glass-card nodes to match the blueprint surface.
- Include a text list of entities, fields, and relationships below the graph for accessibility.

## Implementation Steps

1. Install dependencies.
2. Add design tokens/utilities in `globals.css`.
3. Update `layout.tsx` metadata and fonts.
4. Add `src/lib/utils.ts` and minimal shadcn-style UI primitives.
5. Add planner schemas and types.
6. Add AI prompt builder.
7. Add `/api/plan` route with non-streaming structured output.
8. Build planner shell and idea panel.
9. Build editable brief workspace and section cards.
10. Build read-only React Flow data model graph.
11. Add copy-to-clipboard support for the starter prompt.
12. Verify quality.

## Verification

Run after implementation:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Notes And Constraints

- Do not add persistence yet.
- Do not add auth.
- Do not add payments.
- Do not add a database.
- Avoid streaming in the first version.
- Keep the graph read-only.
- Keep UI aligned with the existing `DESIGN.md` direction.
