import { useCallback, useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { loadCurrentClient } from "@/lib/currentClient";

export const CONSENT_KINDS = [
  { value: "audio", label: "Audio and voice", detail: "Speech is listened to and translated during a conversation." },
  { value: "camera", label: "Camera and room photos", detail: "The room is photographed so hazards can be listed." },
  { value: "data", label: "Care data and notes", detail: "Profile, care plan and visit notes are stored for the care team." },
];

const TTL = 60 * 1000;

let cached = null; // { clientId, at, records }
let inFlight = null; // { clientId, promise }

function readConsent(clientId) {
  if (cached && cached.clientId === clientId && Date.now() - cached.at < TTL) {
    return Promise.resolve(cached.records);
  }
  if (inFlight && inFlight.clientId === clientId) return inFlight.promise;

  const promise = base44.entities.ConsentRecord.filter(
    { client_id: clientId },
    { sort: "-created_date", limit: 50 },
  )
    .then((page) => {
      const records = page.items || [];
      cached = { clientId, at: Date.now(), records };
      return records;
    })
    .finally(() => {
      if (inFlight && inFlight.promise === promise) inFlight = null;
    });

  inFlight = { clientId, promise };
  return promise;
}

/**
 * Consent for this app's single client. Everything that records or stores
 * something the client is entitled to approve waits on these records.
 * The records are shared between the screens showing them, so one visit
 * does not read them once per card.
 */
export function useConsent() {
  const [clientId, setClientId] = useState("");
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async ({ force = false } = {}) => {
    const client = await loadCurrentClient();
    setClientId(client?.id || "");
    if (!client) {
      setRecords([]);
      setLoading(false);
      return [];
    }
    if (force) cached = null;
    const items = await readConsent(client.id);
    setRecords(items);
    setLoading(false);
    return items;
  }, []);

  useEffect(() => {
    load().catch(() => setLoading(false));
  }, [load]);

  const has = useCallback((kind) => records.some((record) => record.kind === kind), [records]);

  return { clientId, records, has, loading, reload: () => load({ force: true }) };
}