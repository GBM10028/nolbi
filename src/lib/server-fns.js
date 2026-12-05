import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

const TranslateInput = z.object({
  text: z.string().min(1).max(1200),
  from: z.string().max(40),
  to: z.string().max(40),
  glossary: z.array(z.string().max(80)).max(60).optional(),
});

/**
 * Translate one conversational turn into the listener's language.
 * Narrow by design: text in, text out.
 */
export const translateTurn = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(TranslateInput)
  .handler(async ({ data, context }) => {
    const glossary = (data.glossary || []).filter(Boolean);
    const glossaryLine = glossary.length
      ? `Use these approved terms exactly when they appear: ${glossary.join(", ")}.`
      : "";

    const result = await context.getBase44().asServiceRole.integrations.Core.InvokeLLM({
      prompt: [
        "You are a medical interpreter in a home care visit between a caregiver and an older adult.",
        `Translate the message from ${data.from} into ${data.to}.`,
        "Keep the spoken register of an older adult and their caregiver: short, plain, warm.",
        "Return only the translation, with no notes, quotes or alternatives.",
        glossaryLine,
        "",
        `Message: ${data.text}`,
      ]
        .filter(Boolean)
        .join("\n"),
      response_json_schema: {
        type: "object",
        properties: {
          translation: { type: "string" },
        },
        required: ["translation"],
      },
    });

    const translation = String(result?.translation || "").trim();
    return { translation: translation || data.text };
  });

const VisitNoteInput = z.object({
  client_name: z.string().max(120),
  caregiver_name: z.string().max(120),
  language: z.string().max(40),
  tasks: z.array(z.string().max(200)).max(40),
  transcript: z.array(z.string().max(600)).max(120),
});

export const draftVisitNote = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(VisitNoteInput)
  .handler(async ({ data, context }) => {
    const result = await context.getBase44().asServiceRole.integrations.Core.InvokeLLM({
      prompt: [
        "Draft a home care visit note for a caregiver to review before it reaches an RN.",
        `Client: ${data.client_name}. Caregiver: ${data.caregiver_name}. Note language: ${data.language}.`,
        "Only use facts present in the material below. Never invent a clinical finding, a medication change or a diagnosis.",
        "Write in plain, professional language. One short paragraph per field.",
        "",
        `Planned tasks: ${data.tasks.join("; ") || "none recorded"}`,
        "Conversation during the visit:",
        data.transcript.slice(-40).join("\n") || "(no conversation captured)",
      ].join("\n"),
      response_json_schema: {
        type: "object",
        properties: {
          summary: { type: "string" },
          tasks_done: { type: "array", items: { type: "string" } },
          concerns: { type: "string" },
          mood: { type: "string" },
          changes: { type: "string" },
          follow_up: { type: "string" },
          interpreter_needed: { type: "boolean" },
        },
        required: ["summary", "tasks_done", "concerns", "mood", "changes", "follow_up"],
      },
    });
    return {
      summary: String(result?.summary || ""),
      concerns: String(result?.concerns || ""),
      mood: String(result?.mood || ""),
      changes: String(result?.changes || ""),
      follow_up: String(result?.follow_up || ""),
      tasks_done: Array.isArray(result?.tasks_done) ? result.tasks_done.map(String) : [],
    };
  });

const CarePlanInput = z.object({
  profile: z.string().max(4000),
  language: z.string().max(40),
});

export const draftCarePlan = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(CarePlanInput)
  .handler(async ({ data, context }) => {
    const result = await context.getBase44().asServiceRole.integrations.Core.InvokeLLM({
      prompt: [
        "Draft a home care plan for an RN to review and approve. Do not give clinical advice.",
        `Write every task title and instruction in this language: ${data.language}.`,
        "Cover ADL and IADL support, medication reminders and one safety task.",
        "Each task needs: title, category (adl, iadl, health or safety), time_of_day (morning, midday, evening or any),",
        "instructions in plain language at a 5th grade reading level, and assigned_to (caregiver or client).",
        "",
        "Client profile:",
        data.profile,
      ].join("\n"),
      response_json_schema: {
        type: "object",
        properties: {
          tasks: {
            type: "array",
            items: {
              type: "object",
              properties: {
                title: { type: "string" },
                category: { type: "string", enum: ["adl", "iadl", "health", "safety"] },
                time_of_day: { type: "string", enum: ["morning", "midday", "evening", "any"] },
                instructions: { type: "string" },
                assigned_to: { type: "string", enum: ["caregiver", "client"] },
              },
              required: ["title", "category", "time_of_day", "instructions", "assigned_to"],
            },
          },
        },
        required: ["tasks"],
      },
    });

    const tasks = Array.isArray(result?.tasks) ? result.tasks.slice(0, 12) : [];
    return { tasks };
  });