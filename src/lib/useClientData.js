import { useCallback, useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";

export function useClientData() {
  const [state, setState] = useState({ client: null, tasks: [], meds: [], notes: [], loading: true });

  const load = useCallback(async () => {
    const clients = await base44.entities.Client.list({ sort: "-created_date", limit: 1 });
    const client = clients.items?.[0] || null;
    if (!client) {
      setState({ client: null, tasks: [], meds: [], notes: [], loading: false });
      return;
    }
    const [tasks, meds, notes] = await Promise.all([
      base44.entities.CareTask.filter({ client_id: client.id }, { sort: "created_date", limit: 100 }),
      base44.entities.Medication.filter({ client_id: client.id }, { sort: "created_date", limit: 50 }),
      base44.entities.VisitNote.filter({ client_id: client.id }, { sort: "-visit_date", limit: 20 }),
    ]);
    setState({
      client,
      tasks: tasks.items || [],
      meds: meds.items || [],
      notes: notes.items || [],
      loading: false,
    });
  }, []);

  useEffect(() => {
    load().catch(() => setState((current) => ({ ...current, loading: false })));
  }, [load]);

  return { ...state, reload: load };
}

export function todayKey() {
  return new Date().toISOString().slice(0, 10);
}