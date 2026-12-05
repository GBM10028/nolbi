import { ShieldAlert } from "lucide-react";

export default function MedicationLimitNotice({ note }) {
  return (
    <div className="rounded-xl border border-primary/30 bg-primary/8 p-3.5">
      <p className="flex items-center gap-2 text-sm font-semibold text-primary">
        <ShieldAlert className="h-4 w-4" />
        Medications are handled by the care team
      </p>
      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
        {note ||
          "This caregiver is marked as not providing medications, so doses and medication tasks are not shown here. The RN or a medication-authorized caregiver takes care of them."}
      </p>
    </div>
  );
}