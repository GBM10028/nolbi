import { useCallback, useEffect, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";

export const CONSENT_KINDS = [
  { value: "audio", label: "Audio and voice", detail: "Speech is listened to and translated during a conversation." },
  { value: "camera", label: "Camera and room photos", detail: "The room is photographed so hazards can be listed." },
  { value: "data", label: "Care data and notes", detail: "Profile, care plan and visit notes are stored for the care team." },
];

/**
 * Consent for this app's single client. Everything that records or stores
 * something the client is entitled to approve waits on these records.
 */
export function useConsent() {
  const clientIdRef = useRef("");
  const [clientId, setClientId] = useState("");
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const fetchRecords = async () => {
      if (!clientIdRef.current) {
        const clients = await base44.entities.Client.list({ sort: "-created_date", limit: 1 });
        clientIdRef.current = clients.items?.[0]?.id || "";
        setClientId(clientIdRef.current);
      }
      if (!clientIdRef.current) return [];
      const page = await base44.entities.ConsentRecord.filter(
        { client_id: clientIdRef.current },
        { sort: "-created_date", limit: 50 },
      );
      return page.items || [];
    };

    let items = await fetchRecords();
    // A slow or just-changed connection can answer before a record is readable.
    if (items.length === 0) {
      await new Promise((resolve) => setTimeout(resolve, 900));
      items = await fetchRecords();
    }
    setRecords(items);
    setLoading(false);
  }, []);

  useEffect(() => {
    load().catch(() => setLoading(false));
  }, [load]);

  const has = useCallback((kind) => records.some((record) => record.kind === kind), [records]);

  return { clientId, records, has, loading, reload: load };
}