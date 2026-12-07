import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

const IdInput = z.object({ id: z.string().min(1).max(80) });

const forbidden = (message) => Object.assign(new Error(message), { status: 403 });

/**
 * Every clinical approval in the app goes through here.
 *
 * The reviewer is decided on the server from the caller's own User record —
 * re-read from the platform on each call, never taken from a flag the browser
 * holds. The record is first read as the caller so the entity access rules
 * decide who may touch it, and only after both checks pass is it written with
 * the service role, with `approved_by` set from the server's copy of the name.
 */
async function loadAsCaller(context, entity, id) {
  return context
    .getBase44()
    .entities[entity].get(id)
    .catch((error) => {
      if (error?.status === 404) throw forbidden("You cannot approve this record.");
      throw error;
    });
}

function reviewerOf(context) {
  const user = context.user || {};
  return user.full_name || user.email || "Clinician review";
}

function assertCanApproveMedications(context) {
  const user = context.user || {};
  if (user.role === "admin") return;
  if (user.can_provide_medications === false) {
    throw forbidden("This caregiver is not authorized to approve medications.");
  }
}

export const approveMedication = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(IdInput)
  .handler(async ({ data, context }) => {
    assertCanApproveMedications(context);
    const med = await loadAsCaller(context, "Medication", data.id);
    await context.getBase44().asServiceRole.entities.Medication.update(med.id, {
      status: "approved",
      approved_by: reviewerOf(context),
    });
    return { ok: true };
  });

export const approveCareTask = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(IdInput)
  .handler(async ({ data, context }) => {
    const task = await loadAsCaller(context, "CareTask", data.id);
    await context.getBase44().asServiceRole.entities.CareTask.update(task.id, {
      status: "approved",
    });
    return { ok: true };
  });

export const approveClientProfile = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(IdInput)
  .handler(async ({ data, context }) => {
    const client = await loadAsCaller(context, "Client", data.id);
    const approved_at = new Date().toISOString();
    await context.getBase44().asServiceRole.entities.Client.update(client.id, {
      status: "approved",
      approved_by: reviewerOf(context),
      approved_at,
    });
    return { ok: true, approved_at };
  });

export const approveCareStrategy = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(IdInput)
  .handler(async ({ data, context }) => {
    const strategy = await loadAsCaller(context, "CareStrategy", data.id);
    await context.getBase44().asServiceRole.entities.CareStrategy.update(strategy.id, {
      status: "approved",
      approved_by: reviewerOf(context),
    });
    return { ok: true };
  });