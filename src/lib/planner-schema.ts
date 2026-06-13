import { z } from "zod";

export const planRequestSchema = z.object({
  idea: z.string().trim().min(10, "Describe the idea in at least 10 characters.").max(3000),
});

export const projectBriefSchema = z.object({
  summary: z.string(),
  targetUsers: z.array(z.string()).min(1),
  coreFeatures: z.array(z.string()).min(1),
  techStack: z.array(z.string()).min(1),
  routes: z.array(z.object({ path: z.string(), name: z.string(), purpose: z.string() })),
  dataModel: z.array(z.object({
    id: z.string(),
    name: z.string(),
    description: z.string(),
    fields: z.array(z.object({
      name: z.string(),
      type: z.string(),
      required: z.boolean(),
      primary: z.boolean().optional(),
    })),
    relationships: z.array(z.object({
      targetEntityId: z.string(),
      type: z.enum(["one-to-one", "one-to-many", "many-to-many"]),
      label: z.string().optional(),
    })),
  })),
  phases: z.array(z.object({ name: z.string(), goal: z.string(), tasks: z.array(z.string()) })),
  risks: z.array(z.string()),
  starterPrompt: z.string(),
});

export type PlanRequest = z.infer<typeof planRequestSchema>;
export type ProjectBrief = z.infer<typeof projectBriefSchema>;
