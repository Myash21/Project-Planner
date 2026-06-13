import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { streamObject } from "ai";
import { NextResponse } from "next/server";

import { buildPlannerPrompt } from "@/lib/planner-prompt";
import { planRequestSchema, projectBriefSchema } from "@/lib/planner-schema";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = planRequestSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid request." }, { status: 400 });
  }

  const apiKey = process.env.OPENROUTER_API_KEY;
  const modelName = process.env.OPENROUTER_MODEL;

  if (!apiKey || !modelName) {
    return NextResponse.json({ error: "Missing OPENROUTER_API_KEY or OPENROUTER_MODEL." }, { status: 500 });
  }

  const openrouter = createOpenRouter({ apiKey });
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      function send(event: unknown) {
        controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
      }

      try {
        const result = streamObject({
          model: openrouter.chat(modelName),
          schema: projectBriefSchema,
          prompt: buildPlannerPrompt(parsed.data.idea),
        });

        for await (const partial of result.partialObjectStream) {
          send({ type: "partial", brief: partial });
        }

        send({ type: "final" });
      } catch (error) {
        send({ type: "error", error: error instanceof Error ? error.message : "Unable to generate a plan." });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
    },
  });
}
