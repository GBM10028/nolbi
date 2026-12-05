import { useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { base44 } from "@/api/base44Client";
import { listCareChanges } from "@/lib/server-fns";

const WEEK = 7 * 24 * 60 * 60 * 1000;
const KEY = ["care-updates"];

async function loadChanges(fetchChanges) {
  const clients = await base44.entities.Client.list({ sort: "-created_date", limit: 1 });
  const client = clients.items?.[0] || null;
  if (!client) return { items: [], seenAt: null };

  const me = await base44.auth.me();
  const seenAt = me?.care_seen_at || new Date(Date.now() - WEEK).toISOString();
  const { items } = await fetchChanges({ data: { client_id: client.id, since: seenAt } });
  return { items: items || [], seenAt };
}

/**
 * What changed for this client since this caregiver last checked in.
 * Shared through the query cache so the bell and the notice fetch once.
 */
export function useCareUpdates() {
  const fetchChanges = useServerFn(listCareChanges);
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: KEY,
    queryFn: () => loadChanges(fetchChanges),
    retry: false,
  });

  const markSeen = useCallback(async () => {
    const now = new Date().toISOString();
    await base44.auth.updateMe({ care_seen_at: now });
    queryClient.setQueryData(KEY, { items: [], seenAt: now });
  }, [queryClient]);

  return {
    items: query.data?.items || [],
    seenAt: query.data?.seenAt || null,
    loading: query.isPending,
    markSeen,
    reload: () => queryClient.invalidateQueries({ queryKey: KEY }),
  };
}