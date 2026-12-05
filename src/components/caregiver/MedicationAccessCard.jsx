import { Switch } from "@/components/ui/switch";
import { useMedicationAccess } from "@/lib/useMedicationAccess";

export default function MedicationAccessCard() {
  const { allowed, setAllowed } = useMedicationAccess();

  return (
    <section className="rounded-2xl border border-border bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold">This caregiver provides medications</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Turn this off if you are not cleared to give medications. Doses and medication tasks are then hidden on
            this device, and the care team handles them.
          </p>
        </div>
        <Switch
          checked={allowed}
          onCheckedChange={(value) => setAllowed(value)}
          aria-label="This caregiver provides medications"
          className="mt-1 shrink-0"
        />
      </div>
    </section>
  );
}