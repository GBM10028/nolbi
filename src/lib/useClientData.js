import { useCallback, useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { readCache, writeCache } from "@/lib/offline";
import { useConnection } from "@/lib/useConnection";

const EMPTY = { client: null, tasks: [], meds: [], notes: [], strategies: [] };

export function useClientData({ enabled = true } = {}) {
  const { offline } = useConnection();
  const [state, setState] = useState({ ...EMPTY, loading: true });

  const load = useCallback(async () => {
    const clients = await base44.entities.Client.list({ sort: "-created_date", limit: 1 });
    const client = clients.items?.[0] || null;
    if (!client) {
      setState({ ...EMPTY, loading: false });
      return;
    }
    const [tasks, meds, notes, strategies] = await Promise.all([
      base44.entities.CareTask.filter({ client_id: client.id }, { sort: "created_date", limit: 100 }),
      base44.entities.Medication.filter({ client_id: client.id }, { sort: "created_date", limit: 50 }),
      base44.entities.VisitNote.filter({ client_id: client.id }, { sort: "-visit_date", limit: 20 }),
      base44.entities.CareStrategy.filter({ client_id: client.id }, { sort: "-created_date", limit: 10 }),
    ]);
    const next = {
      client,
      tasks: tasks.items || [],
      meds: meds.items || [],
      notes: notes.items || [],
      strategies: strategies.items || [],
    };
    setState({ ...next, loading: false });
    writeCache("clientData", next);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const cached = readCache("clientData");
    if (cached) setState({ ...EMPTY, ...cached, loading: false });
    if (offline) {
      setState((current) => ({ ...current, loading: false }));
      return;
    }
    load().catch(() => setState((current) => ({ ...current, loading: false })));
  }, [load, offline, enabled]);

  return { ...state, reload: load };
}

export function todayKey() {
  return new Date().toISOString().slice(0, 10);
}