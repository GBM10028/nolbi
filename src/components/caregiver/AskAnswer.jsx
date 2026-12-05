import { Stethoscope } from "lucide-react";

export default function AskAnswer({ item }) {
  if (item.question) {
    return (
      <p className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-primary px-3.5 py-2 text-sm font-medium text-primary-foreground">
        {item.question}
      </p>
    );
  }

  return (
    <div className="max-w-[92%] rounded-2xl rounded-bl-md border border-border bg-background px-3.5 py-2.5">
      <p className="text-sm leading-relaxed">{item.answer}</p>
      {item.source ? (
        <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          {item.source}
        </p>
      ) : null}
      {item.needs_clinician ? (
        <p className="mt-2 flex items-start gap-1.5 text-xs leading-relaxed text-primary">
          <Stethoscope className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          Clinical question — this goes to the licensed clinician, not the app.
        </p>
      ) : null}
    </div>
  );
}