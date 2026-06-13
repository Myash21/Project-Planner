export function buildPlannerPrompt(idea: string) {
  return `Convert this rough app idea into a practical tutorial-sized project brief: ${idea}

Return only valid structured data matching the schema. Be concise: 1 short summary paragraph, 3-5 target users, 4-6 core features, 4-6 tech stack items, 3-6 routes, 2-4 data entities, 3-5 phases, and 3-5 risks.

Keep scope small. Do not add auth, a real database, payments, background jobs, or persistence. Prefer Next.js App Router, Tailwind CSS, shadcn-style UI, AI SDK, and OpenRouter where useful. Include a lightweight conceptual data model for planning only. Include build phases, realistic risks, and a final starter prompt that a coding agent can use. Keep every string practical and brief.`;
}
