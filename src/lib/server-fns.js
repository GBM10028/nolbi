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

const ScanInput = z.object({
  file_uri: z.string().min(4).max(600),
  room: z.string().max(60).optional(),
});

/**
 * Look at one photo of a room and return hazards only.
 * The photo is passed straight through for analysis — it is never stored.
 */
export const scanEnvironment = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(ScanInput)
  .handler(async ({ data, context }) => {
    const result = await context.getBase44().asServiceRole.integrations.Core.InvokeLLM({
      prompt: [
        "You are reviewing one photo of a room used by an older adult, sent from their handheld device.",
        `Room: ${data.room || "unspecified"}.`,
        "List only what you can actually see that could cause a fall, a scald, a medication mix-up, or that makes the room hard to use for someone with hearing or vision loss.",
        "Never describe or identify people. Never guess at a diagnosis. Never comment on cleanliness or on the person.",
        "Each finding needs: label (what you see, under 8 words), severity (low, medium or high), action (one plain instruction, under 20 words).",
        "If the room looks safe, return no findings and say so in the summary.",
        "summary: one short sentence for the caregiver.",
      ].join("\n"),
      file_urls: [data.file_uri],
      response_json_schema: {
        type: "object",
        properties: {
          summary: { type: "string" },
          findings: {
            type: "array",
            items: {
              type: "object",
              properties: {
                label: { type: "string" },
                severity: { type: "string", enum: ["low", "medium", "high"] },
                action: { type: "string" },
              },
              required: ["label", "severity", "action"],
            },
          },
        },
        required: ["summary", "findings"],
      },
    });

    const findings = (Array.isArray(result?.findings) ? result.findings : [])
      .slice(0, 10)
      .map((item) => ({
        label: String(item?.label || "").slice(0, 120),
        severity: ["low", "medium", "high"].includes(item?.severity) ? item.severity : "medium",
        action: String(item?.action || "").slice(0, 200),
      }))
      .filter((item) => item.label);

    return { summary: String(result?.summary || ""), findings };
  });

const StrategyInput = z.object({
  profile: z.string().min(1).max(4000),
  progress: z.string().max(2000),
  language: z.string().max(40),
  previous: z.string().max(1200).optional(),
});

/**
 * Turn the client's profile and this week's plan progress into how the device
 * should speak, show and pace words. Advice for the caregiver, approved by the
 * clinician — never a diagnosis.
 */
export const draftCommunicationStrategy = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(StrategyInput)
  .handler(async ({ data, context }) => {
    const result = await context.getBase44().asServiceRole.integrations.Core.InvokeLLM({
      prompt: [
        "You advise a caregiver on how to communicate with an older adult who has hearing loss, low vision, low literacy or a language barrier.",
        "Read the profile and the care plan progress, then describe how this device should be used with this person right now.",
        "Never diagnose. Never give clinical advice. Never interpret screening results.",
        "Anything clinical is phrased as what to watch for and report to the registered nurse.",
        "Use plain language at a 5th grade reading level.",
        `Write the summary, adjustments, clinical_focus, psychosocial_focus and progress_note in this language: ${data.language}.`,
        "output_mode is how words reach the client: read (large captions only), listen (speech only) or both.",
        "text_scale is caption size from 1.0 to 1.6. speech_rate is speaking pace from 0.7 to 1.1.",
        "adjustments are 3 to 5 short instructions the caregiver can follow in the next conversation.",
        "",
        "Client profile:",
        data.profile,
        "",
        "Care plan progress:",
        data.progress,
        data.previous ? `\nCurrent strategy to refine:\n${data.previous}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
      response_json_schema: {
        type: "object",
        properties: {
          summary: { type: "string" },
          adjustments: { type: "array", items: { type: "string" } },
          clinical_focus: { type: "string" },
          psychosocial_focus: { type: "string" },
          progress_note: { type: "string" },
          output_mode: { type: "string", enum: ["read", "listen", "both"] },
          text_scale: { type: "number" },
          speech_rate: { type: "number" },
        },
        required: [
          "summary",
          "adjustments",
          "clinical_focus",
          "psychosocial_focus",
          "progress_note",
          "output_mode",
          "text_scale",
          "speech_rate",
        ],
      },
    });

    const clamp = (value, min, max, fallback) => {
      const number = Number(value);
      return Number.isFinite(number) ? Math.min(max, Math.max(min, number)) : fallback;
    };

    return {
      summary: String(result?.summary || "").trim(),
      adjustments: Array.isArray(result?.adjustments) ? result.adjustments.map(String).slice(0, 6) : [],
      clinical_focus: String(result?.clinical_focus || "").trim(),
      psychosocial_focus: String(result?.psychosocial_focus || "").trim(),
      progress_note: String(result?.progress_note || "").trim(),
      output_mode: ["read", "listen", "both"].includes(result?.output_mode) ? result.output_mode : "both",
      text_scale: clamp(result?.text_scale, 1, 1.6, 1.15),
      speech_rate: clamp(result?.speech_rate, 0.7, 1.1, 0.9),
    };
  });

const ChangesInput = z.object({
  client_id: z.string().min(1).max(80),
  since: z.string().min(4).max(40),
});

/**
 * What changed since the caregiver last checked in: change-of-condition notes,
 * new care plan items and level-of-function updates. Read-only.
 */
export const listCareChanges = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(ChangesInput)
  .handler(async ({ data, context }) => {
    const db = context.getBase44();
    const sinceTime = new Date(data.since).getTime();
    const isAfter = (stamp) => {
      const time = new Date(stamp).getTime();
      return Number.isFinite(time) && time > sinceTime;
    };
    const isNew = (record) => isAfter(record?.created_date);
    const clip = (value, length = 220) =>
      String(value || "")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, length);

    const [notes, tasks, meds, strategies, client] = await Promise.all([
      db.entities.VisitNote.filter({ client_id: data.client_id }, { sort: "-created_date", limit: 15 }),
      db.entities.CareTask.filter({ client_id: data.client_id }, { sort: "-created_date", limit: 20 }),
      db.entities.Medication.filter({ client_id: data.client_id }, { sort: "-created_date", limit: 15 }),
      db.entities.CareStrategy.filter({ client_id: data.client_id }, { sort: "-created_date", limit: 10 }),
      db.entities.Client.get(data.client_id).catch((error) => {
        if (error?.status === 404) return null;
        throw error;
      }),
    ]);

    const items = [];

    for (const note of notes.items || []) {
      if (!isNew(note)) continue;
      const change = clip(note.changes) || clip(note.concerns);
      items.push({
        id: `note-${note.id}`,
        kind: "condition",
        title: change ? "Change of condition noted" : "New visit note",
        detail: change || clip(note.summary),
        at: note.created_date,
        to: "/caregiver",
      });
    }

    for (const task of tasks.items || []) {
      if (!isNew(task)) continue;
      items.push({
        id: `task-${task.id}`,
        kind: "plan",
        title: `Care task: ${clip(task.title, 90)}`,
        detail: clip(task.instructions),
        at: task.created_date,
        to: "/plan",
      });
    }

    for (const med of meds.items || []) {
      if (!isNew(med)) continue;
      items.push({
        id: `med-${med.id}`,
        kind: "plan",
        title: `Medication: ${clip(med.name, 80)}${med.dose ? ` ${clip(med.dose, 30)}` : ""}`,
        detail: clip(med.schedule || med.purpose),
        at: med.created_date,
        to: "/plan",
      });
    }

    for (const strategy of strategies.items || []) {
      if (!isNew(strategy)) continue;
      items.push({
        id: `strategy-${strategy.id}`,
        kind: "function",
        title: "Communication plan updated",
        detail: clip(strategy.summary),
        at: strategy.created_date,
        to: "/caregiver",
      });
    }

    if (isAfter(client?.updated_date)) {
      items.push({
        id: `client-${client.updated_date}`,
        kind: "function",
        title: "Level of function or profile updated",
        detail: clip([client.mobility, client.hearing_notes, client.diagnoses].filter(Boolean).join(" · ")),
        at: client.updated_date,
        to: "/profile",
      });
    }

    items.sort((a, b) => (a.at < b.at ? 1 : -1));
    return { items };
  });

const RemindersInput = z.object({ client_id: z.string().min(1).max(80) });

/** Pending appointment reminders for one client, for a caller allowed to see that client. */
export const listPendingReminders = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(RemindersInput)
  .handler(async ({ data, context }) => {
    await context.getBase44().entities.Client.get(data.client_id);
    const page = await context
      .getBase44()
      .asServiceRole.entities.AppointmentReminder.filter(
        { client_id: data.client_id, status: "pending" },
        { sort: "due_at", limit: 10 },
      );
    return page.items || [];
  });

export const dismissReminder = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(RemindersInput.extend({ id: z.string().min(1).max(80) }))
  .handler(async ({ data, context }) => {
    await context.getBase44().entities.Client.get(data.client_id);
    await context
      .getBase44()
      .asServiceRole.entities.AppointmentReminder.update(data.id, { status: "dismissed" });
    return { ok: true };
  });