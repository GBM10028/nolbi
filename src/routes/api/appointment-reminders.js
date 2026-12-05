import { createFileRoute } from "@tanstack/react-router";
import { requireUserRoute } from "@/lib/auth-middleware";

const TZ = "America/Los_Angeles";
const APP_URL = "https://heavenly-bridge-care-connect.base44.app";

// Two moments per visit: the evening before, and the morning of.
const LEADS = [
  { key: "day_before", hour: 18, word: "tomorrow" },
  { key: "same_day", hour: 7, word: "today" },
];

function localNow() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hour12: false,
  }).formatToParts(new Date());
  const get = (type) => parts.find((part) => part.type === type)?.value;
  return { date: `${get("year")}-${get("month")}-${get("day")}`, hour: Number(get("hour")) };
}

function addDays(dateKey, days) {
  const date = new Date(`${dateKey}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function messageFor(appointment, lead) {
  const head = `${appointment.title} ${lead.word}${appointment.time ? ` at ${appointment.time}` : ""}`;
  const detail = [appointment.provider, appointment.location].filter(Boolean).join(" · ");
  return detail ? `${head} · ${detail}` : head;
}

export const Route = createFileRoute("/api/appointment-reminders")({
  server: {
    middleware: [requireUserRoute],
    handlers: {
      POST: async ({ context }) => {
        if (context.user?.role !== "admin") {
          return Response.json({ error: "Forbidden" }, { status: 403 });
        }

        const db = context.getBase44().asServiceRole;
        const now = localNow();
        const tomorrow = addDays(now.date, 1);

        const appointments = await db.entities.Appointment.filter(
          { date: { $gte: now.date, $lte: tomorrow } },
          { sort: "date", limit: 200 },
        );
        const upcoming = appointments.items || [];
        if (!upcoming.length) return Response.json({ checked: 0, created: 0 });

        const existing = await db.entities.AppointmentReminder.filter(
          { appointment_id: { $in: upcoming.map((item) => item.id) } },
          { limit: 500 },
        );
        const seen = new Set((existing.items || []).map((item) => `${item.appointment_id}:${item.lead}`));

        const toCreate = [];
        for (const appointment of upcoming) {
          for (const lead of LEADS) {
            const dueDate = lead.key === "day_before" ? addDays(appointment.date, -1) : appointment.date;
            if (dueDate !== now.date || now.hour < lead.hour) continue;
            const key = `${appointment.id}:${lead.key}`;
            if (seen.has(key)) continue;
            seen.add(key);
            toCreate.push({
              client_id: appointment.client_id,
              appointment_id: appointment.id,
              title: appointment.title,
              message: messageFor(appointment, lead),
              appointment_date: appointment.date,
              appointment_time: appointment.time || "",
              lead: lead.key,
              due_at: `${now.date}T${String(lead.hour).padStart(2, "0")}:00`,
              status: "pending",
            });
          }
        }

        if (toCreate.length) await db.entities.AppointmentReminder.bulkCreate(toCreate);

        // The same reminder also goes to the caregiver's sign-in address.
        let emailed = 0;
        const clientIds = [...new Set(toCreate.map((item) => item.client_id).filter(Boolean))];
        if (clientIds.length) {
          const clients = await db.entities.Client.filter({ id: { $in: clientIds } }, { limit: 50 });
          const contacts = new Map();
          for (const client of clients.items || []) {
            if (!client.created_by_id) continue;
            const owner = await db.entities.User.get(client.created_by_id).catch(() => null);
            if (owner?.email) {
              contacts.set(client.id, {
                email: owner.email,
                name: client.preferred_name || client.first_name || "your client",
              });
            }
          }
          for (const reminder of toCreate) {
            const contact = contacts.get(reminder.client_id);
            if (!contact) continue;
            try {
              await db.integrations.Core.SendEmail({
                to: contact.email,
                template_name: "AppointmentReminder",
                category: "transactional",
                variables: {
                  client_name: contact.name,
                  message: reminder.message,
                  appointment_date: reminder.appointment_date,
                  appointment_time: reminder.appointment_time || "See the appointment",
                  action_url: `${APP_URL}/caregiver`,
                },
              });
              emailed += 1;
            } catch {
              /* the in-app reminder still stands */
            }
          }
        }

        return Response.json({ checked: upcoming.length, created: toCreate.length, emailed });
      },
    },
  },
});